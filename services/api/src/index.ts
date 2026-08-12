import express from "express";
import cors from "cors";
import http from "node:http";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { Server } from "socket.io";
import { rateLimit } from "express-rate-limit";
import { GameManager } from "./game/GameManager.js";
import { getProblem, listProblems, publicProblem, removeApprovedProblem, setApprovedProblems, upsertApprovedProblem } from "./problems.js";
import { judge } from "./judge/judge.js";
import { clearSessionCookie, optionalAuth, requireAuth, setSessionCookie, signToken, type AuthRequest } from "./auth.js";
import { mutateDB, publicUser, readDB, type DBProblemSubmission, type DBUser } from "./db/database.js";
import type { LevelFilter, Problem, TestCase } from "./types.js";

const port = Number(process.env.PORT || 3000);
const configuredOrigins = String(process.env.WEB_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);
const adminSecret = process.env.ADMIN_SECRET?.trim() || "";
const app = express();
const server = http.createServer(app);

function originAllowed(origin?: string) {
  if (!origin) return true;
  return configuredOrigins.includes("*") || configuredOrigins.includes(origin);
}

const io = new Server(server, {
  cors: {
    origin(origin, callback) { callback(null, originAllowed(origin)); },
    credentials: true
  },
  allowRequest(req, callback) {
    callback(null, originAllowed(req.headers.origin));
  },
  transports: ["websocket", "polling"],
  maxHttpBufferSize: 128 * 1024
});

app.set("trust proxy", process.env.TRUST_PROXY === "1" ? 1 : false);
app.disable("x-powered-by");
app.use(cors({
  origin(origin, callback) { callback(null, originAllowed(origin)); },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
}));
app.use(express.json({ limit: "160kb", strict: true }));
app.use(rateLimit({ windowMs: 60_000, limit: 220, standardHeaders: "draft-7", legacyHeaders: false }));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  if (process.env.NODE_ENV === "production") res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
});

app.use((req, res, next) => {
  if (["POST", "PATCH", "PUT", "DELETE"].includes(req.method)) {
    const origin = req.headers.origin;
    if (origin && !originAllowed(origin)) return res.status(403).json({ error: "Origine refusée." });
    if (req.path.startsWith("/api/") && req.headers["x-requested-with"] !== "AlgoArena") {
      return res.status(403).json({ error: "Requête refusée." });
    }
  }
  next();
});

function cleanUsername(raw: unknown) {
  return String(raw || "")
    .normalize("NFKC")
    .trim()
    .replace(/[<>\n\r]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 18);
}

function cleanEmail(raw: unknown) {
  return String(raw || "").normalize("NFKC").trim().toLowerCase().slice(0, 180);
}

function cleanInstitution(raw: unknown) {
  return String(raw || "")
    .normalize("NFKC")
    .trim()
    .replace(/[<>\n\r]/g, "")
    .replace(/\s+/g, " ")
    .slice(0, 120);
}

function cleanPlain(raw: unknown, max: number) {
  return String(raw || "").normalize("NFKC").replace(/\r/g, "").trim().slice(0, max);
}

function cleanCategory(raw: unknown) {
  const value = String(raw || "algorithmique").toLowerCase().replace(/[^a-z0-9_-]/g, "_").replace(/_+/g, "_").slice(0, 40);
  return value || "algorithmique";
}

function normalizeTests(raw: unknown): TestCase[] {
  if (!Array.isArray(raw)) throw new Error("Les tests sont invalides.");
  if (raw.length < 2 || raw.length > 12) throw new Error("Entre 2 et 12 tests sont requis.");
  let totalBytes = 0;
  return raw.map((item: any, index) => {
    const input = cleanPlain(item?.input, 20_000);
    const output = cleanPlain(item?.output, 20_000);
    totalBytes += Buffer.byteLength(input) + Buffer.byteLength(output);
    if (totalBytes > 80_000) throw new Error("Les tests sont trop volumineux.");
    return { input: `${input}\n`, output, hidden: index > 0 };
  });
}

function normalizeCommunityProblem(raw: any, id: string): Problem {
  const difficulty = ["pre_bac", "bac_nsi", "post_bac"].includes(String(raw?.difficulty)) ? raw.difficulty as Exclude<LevelFilter, "all"> : undefined;
  if (!difficulty) throw new Error("Niveau invalide.");
  const title = cleanPlain(raw?.title, 90);
  const description = cleanPlain(raw?.description, 1200);
  const inputSpec = cleanPlain(raw?.inputSpec, 1000);
  const outputSpec = cleanPlain(raw?.outputSpec, 1000);
  const constraints = cleanPlain(raw?.constraints, 800);
  const exampleInput = cleanPlain(raw?.exampleInput, 20_000);
  const exampleOutput = cleanPlain(raw?.exampleOutput, 20_000);
  const solutionPython = String(raw?.solutionPython || "").replace(/\r/g, "").slice(0, 30_000);
  if (title.length < 4 || description.length < 20 || inputSpec.length < 3 || outputSpec.length < 3 || solutionPython.trim().length < 8) {
    throw new Error("Le problème est incomplet.");
  }
  const tests = normalizeTests(raw?.tests);
  const starterCode = {
    python: "def main():\n    # lis stdin puis affiche la réponse\n    pass\n\nif __name__ == '__main__':\n    main()\n",
    c: "#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n",
    ocaml: "let () =\n  (* lis stdin puis affiche la réponse *)\n  ()\n"
  };
  return {
    id,
    title,
    description,
    inputSpec,
    outputSpec,
    constraints,
    exampleInput,
    exampleOutput,
    difficulty,
    category: cleanCategory(raw?.category),
    tests,
    starterCode,
    solutionPython,
    botDelay: difficulty === "post_bac" ? 75 : difficulty === "bac_nsi" ? 58 : 45
  };
}

async function refreshApprovedProblems() {
  const db = await readDB();
  setApprovedProblems(db.problemSubmissions.filter((submission) => submission.status === "approved").map((submission) => submission.problem));
}

app.get("/health", (_req, res) => res.json({ ok: true, service: "algoarena-api", time: new Date().toISOString() }));

app.get("/api/problems", (req, res) => {
  const level = typeof req.query.level === "string" ? req.query.level as LevelFilter : "all";
  res.json(listProblems(level));
});

app.get("/api/problems/:id", (req, res) => {
  const problem = getProblem(req.params.id);
  if (!problem) return res.status(404).json({ error: "Exercice introuvable." });
  res.json(publicProblem(problem));
});

const authLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 12, standardHeaders: "draft-7", legacyHeaders: false });
const reportLimiter = rateLimit({ windowMs: 10 * 60_000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false });
const proposalLimiter = rateLimit({ windowMs: 60 * 60_000, limit: 8, standardHeaders: "draft-7", legacyHeaders: false });
const profileLimiter = rateLimit({ windowMs: 10 * 60_000, limit: 40, standardHeaders: "draft-7", legacyHeaders: false });
const adminLimiter = rateLimit({ windowMs: 60_000, limit: 40, standardHeaders: "draft-7", legacyHeaders: false });

app.post("/api/auth/register", authLimiter, async (req, res) => {
  const username = cleanUsername(req.body?.username);
  const email = cleanEmail(req.body?.email);
  const password = String(req.body?.password || "");
  const institution = cleanInstitution(req.body?.institution) || undefined;
  if (username.length < 2) return res.status(400).json({ error: "Le nom de joueur doit contenir au moins 2 caractères." });
  if (!/^[A-Za-z0-9._-]+$/.test(username)) return res.status(400).json({ error: "Le nom de joueur ne peut contenir que des lettres, chiffres, points, tirets ou underscores." });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: "Adresse e-mail invalide." });
  if (password.length < 10 || password.length > 128) return res.status(400).json({ error: "Le mot de passe doit contenir entre 10 et 128 caractères." });
  const db = await readDB();
  if (db.users.some((user) => user.email === email)) return res.status(409).json({ error: "Un compte existe déjà avec cet e-mail." });
  if (db.users.some((user) => user.username.toLowerCase() === username.toLowerCase())) return res.status(409).json({ error: "Ce nom de joueur est déjà pris." });
  const id = randomUUID();
  const passwordHash = await bcrypt.hash(password, 12);
  await mutateDB((data) => {
    data.users.push({
    id,
    username,
    email,
    passwordHash,
    totalLp: 1000,
    weeklyLp: 0,
    peakLp: 1000,
    ratingGames: 0,
    sessionVersion: 0,
    recentRatedOpponents: [],
    gamesPlayed: 0,
    gamesWon: 0,
    streak: 0,
    level: "post_bac",
    institution,
    createdAt: new Date().toISOString()
  });
  });
  const user = await publicUser(id);
  setSessionCookie(res, signToken(id, 0));
  res.status(201).json({ user });
});

app.post("/api/auth/login", authLimiter, async (req, res) => {
  const email = cleanEmail(req.body?.email);
  const password = String(req.body?.password || "");
  if (password.length > 128) return res.status(400).json({ error: "Identifiants invalides." });
  const db = await readDB();
  const user = db.users.find((entry) => entry.email === email);
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : await bcrypt.compare(password || "x", "$2a$12$3nHF1XUt0vh3Z/EM6VzYSeVjCTuAeQeYQ9jLDYGUMFmteu2VSCLvK").catch(() => false);
  if (!user || !valid) return res.status(401).json({ error: "E-mail ou mot de passe incorrect." });
  if (user.bannedAt) return res.status(403).json({ error: "Ce compte est suspendu." });
  setSessionCookie(res, signToken(user.id, user.sessionVersion || 0));
  res.json({ user: await publicUser(user.id) });
});

app.post("/api/auth/logout", requireAuth, async (req: AuthRequest, res) => {
  await mutateDB((db) => {
    const user = db.users.find((entry) => entry.id === req.userId);
    if (user) user.sessionVersion = (user.sessionVersion || 0) + 1;
  });
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get("/api/auth/me", requireAuth, async (req: AuthRequest, res) => {
  const user = await publicUser(req.userId!);
  if (!user) return res.status(404).json({ error: "Compte introuvable." });
  res.json(user);
});

app.get("/api/leaderboard", async (_req, res) => {
  const db = await readDB();
  const users = [...db.users]
    .filter((user) => !user.bannedAt)
    .sort((a, b) => b.totalLp - a.totalLp || b.gamesWon - a.gamesWon)
    .slice(0, 100)
    .map(({ passwordHash: _, createdAt: __, email: ___, bannedAt: ____, banReason: _____, sessionVersion: ______, recentRatedOpponents: _______, ...user }) => user);
  res.json(users);
});

app.get("/api/leaderboard/institutions", async (_req, res) => {
  const db = await readDB();
  const grouped = new Map<string, DBUser[]>();
  for (const user of db.users) {
    if (user.bannedAt || (user.ratingGames || 0) < 10) continue;
    const institution = cleanInstitution(user.institution);
    if (!institution) continue;
    const key = institution.toLocaleLowerCase("fr-FR");
    const list = grouped.get(key) || [];
    list.push(user);
    grouped.set(key, list);
  }
  const rows = [...grouped.values()].map((users) => {
    const ordered = [...users].sort((a, b) => b.totalLp - a.totalLp);
    const top = ordered.slice(0, 5);
    return {
      institution: cleanInstitution(ordered[0]?.institution),
      score: top.reduce((sum, user) => sum + user.totalLp, 0),
      players: users.length,
      averageLp: Math.round(users.reduce((sum, user) => sum + user.totalLp, 0) / users.length),
      wins: users.reduce((sum, user) => sum + user.gamesWon, 0)
    };
  }).sort((a, b) => b.score - a.score || b.averageLp - a.averageLp || b.wins - a.wins).slice(0, 100);
  res.json(rows);
});

app.patch("/api/auth/me/institution", profileLimiter, requireAuth, async (req: AuthRequest, res) => {
  const institution = cleanInstitution(req.body?.institution) || undefined;
  await mutateDB((db) => {
    const user = db.users.find((entry) => entry.id === req.userId);
    if (user) user.institution = institution;
  });
  const user = await publicUser(req.userId!);
  if (!user) return res.status(404).json({ error: "Compte introuvable." });
  res.json(user);
});

app.patch("/api/auth/me/profile", profileLimiter, requireAuth, async (req: AuthRequest, res) => {
  const username = cleanUsername(req.body?.username);
  const email = cleanEmail(req.body?.email);
  const institution = cleanInstitution(req.body?.institution) || undefined;
  const currentPassword = String(req.body?.currentPassword || "");
  const newPassword = String(req.body?.newPassword || "");

  if (username.length < 2) return res.status(400).json({ error: "Le nom de joueur doit contenir au moins 2 caractères." });
  if (!/^[A-Za-z0-9._-]+$/.test(username)) return res.status(400).json({ error: "Le nom de joueur ne peut contenir que des lettres, chiffres, points, tirets ou underscores." });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: "Adresse e-mail invalide." });
  if (newPassword && (newPassword.length < 10 || newPassword.length > 128)) {
    return res.status(400).json({ error: "Le nouveau mot de passe doit contenir entre 10 et 128 caractères." });
  }
  if (currentPassword.length > 128) return res.status(400).json({ error: "Mot de passe actuel invalide." });

  const db = await readDB();
  const current = db.users.find((entry) => entry.id === req.userId);
  if (!current) return res.status(404).json({ error: "Compte introuvable." });

  if (db.users.some((entry) => entry.id !== current.id && entry.username.toLowerCase() === username.toLowerCase())) {
    return res.status(409).json({ error: "Ce nom de joueur est déjà pris." });
  }
  if (db.users.some((entry) => entry.id !== current.id && entry.email === email)) {
    return res.status(409).json({ error: "Un compte existe déjà avec cet e-mail." });
  }

  const emailChanged = email !== current.email;
  const passwordChanged = newPassword.length > 0;

  if (emailChanged || passwordChanged) {
    const valid = currentPassword.length > 0 && await bcrypt.compare(currentPassword, current.passwordHash).catch(() => false);
    if (!valid) return res.status(401).json({ error: "Mot de passe actuel incorrect." });
  }

  const passwordHash = passwordChanged ? await bcrypt.hash(newPassword, 12) : undefined;
  let nextSessionVersion = current.sessionVersion || 0;

  await mutateDB((data) => {
    const user = data.users.find((entry) => entry.id === req.userId);
    if (!user) return;

    user.username = username;
    user.email = email;
    user.institution = institution;

    if (passwordHash) {
      user.passwordHash = passwordHash;
      user.sessionVersion = (user.sessionVersion || 0) + 1;
      nextSessionVersion = user.sessionVersion;
    }

    for (const submission of data.problemSubmissions) {
      if (submission.userId === user.id) submission.username = username;
    }
    for (const report of data.reports) {
      if (report.userId === user.id) report.username = username;
    }
  });

  if (passwordChanged) setSessionCookie(res, signToken(req.userId!, nextSessionVersion));

  const user = await publicUser(req.userId!);
  if (!user) return res.status(404).json({ error: "Compte introuvable." });
  res.json(user);
});

app.post("/api/reports", reportLimiter, optionalAuth, async (req: AuthRequest, res) => {
  const type = req.body?.type === "problem" ? "problem" : req.body?.type === "player" ? "player" : "bug";
  const message = cleanPlain(req.body?.message, 3000);
  const context = cleanPlain(req.body?.context, 300) || undefined;
  if (message.length < 5) return res.status(400).json({ error: "Décris le problème en quelques mots." });
  const db = await readDB();
  const user = req.userId ? db.users.find((entry) => entry.id === req.userId) : undefined;
  await mutateDB((data) => {
    data.reports.push({ id: randomUUID(), type, message, context, userId: user?.id, username: user?.username, resolved: false, createdAt: new Date().toISOString() });
  });
  res.status(201).json({ ok: true });
});

app.get("/api/problem-submissions/mine", requireAuth, async (req: AuthRequest, res) => {
  const db = await readDB();
  res.json(db.problemSubmissions
    .filter((submission) => submission.userId === req.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(({ problem, ...submission }) => ({ ...submission, problem: publicProblem(problem) })));
});

app.post("/api/problem-submissions", proposalLimiter, requireAuth, async (req: AuthRequest, res) => {
  try {
    const db = await readDB();
    const user = db.users.find((entry) => entry.id === req.userId);
    if (!user) return res.status(404).json({ error: "Compte introuvable." });
    const id = `community-${randomUUID()}`;
    const problem = normalizeCommunityProblem(req.body, id);
    const now = new Date().toISOString();
    const submission: DBProblemSubmission = { id: randomUUID(), userId: user.id, username: user.username, status: "pending", problem, createdAt: now, updatedAt: now };
    await mutateDB((data) => {
      data.problemSubmissions.push(submission);
    });
    res.status(201).json({ id: submission.id, status: submission.status });
  } catch (error: any) {
    res.status(400).json({ error: error.message || "Proposition invalide." });
  }
});

const ADMIN_COOKIE = process.env.NODE_ENV === "production" ? "__Host-algoarena_admin" : "algoarena_admin";
const ADMIN_SESSION_SECONDS = 30 * 60;

function parseCookieHeader(header?: string) {
  const cookies: Record<string, string> = {};
  for (const part of String(header || "").split(";")) {
    const index = part.indexOf("=");
    if (index <= 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    try { cookies[key] = decodeURIComponent(value); }
    catch { cookies[key] = value; }
  }
  return cookies;
}

function safeEqualText(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && left.length > 0 && timingSafeEqual(left, right);
}

function adminSecretMatches(value: unknown) {
  return adminSecret.length >= 32 && safeEqualText(String(value || ""), adminSecret);
}

function createAdminSession() {
  const expires = Date.now() + ADMIN_SESSION_SECONDS * 1000;
  const nonce = randomBytes(18).toString("base64url");
  const body = `${expires}.${nonce}`;
  const mac = createHmac("sha256", adminSecret).update(body).digest("base64url");
  return `${body}.${mac}`;
}

function adminSessionValid(req: express.Request) {
  const token = parseCookieHeader(req.headers.cookie)[ADMIN_COOKIE];
  if (!token || adminSecret.length < 32) return false;
  const [expiresRaw, nonce, suppliedMac, extra] = token.split(".");
  if (!expiresRaw || !nonce || !suppliedMac || extra) return false;
  const expires = Number(expiresRaw);
  if (!Number.isSafeInteger(expires) || expires <= Date.now() || expires > Date.now() + (ADMIN_SESSION_SECONDS + 60) * 1000) return false;
  const body = `${expiresRaw}.${nonce}`;
  const expectedMac = createHmac("sha256", adminSecret).update(body).digest("base64url");
  return safeEqualText(suppliedMac, expectedMac);
}

function setAdminSessionCookie(res: express.Response) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const token = createAdminSession();
  res.setHeader("Set-Cookie", `${ADMIN_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${ADMIN_SESSION_SECONDS}; SameSite=Strict${secure}`);
}

function clearAdminSessionCookie(res: express.Response) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${ADMIN_COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict${secure}`);
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!adminSessionValid(req)) {
    clearAdminSessionCookie(res);
    return res.status(401).json({ error: "Session administrateur requise." });
  }
  next();
}

const adminAuthLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 6, standardHeaders: "draft-7", legacyHeaders: false });
app.use("/admin-api", (_req, res, next) => { res.setHeader("Cache-Control", "no-store"); next(); });
app.post("/admin-api/session", adminAuthLimiter, (req, res) => {
  if (!adminSecretMatches(req.body?.secret)) return res.status(401).json({ error: "Secret administrateur incorrect." });
  setAdminSessionCookie(res);
  res.json({ ok: true, expiresInSeconds: ADMIN_SESSION_SECONDS });
});
app.get("/admin-api/session", requireAdmin, (_req, res) => res.json({ ok: true }));
app.delete("/admin-api/session", requireAdmin, (_req, res) => {
  clearAdminSessionCookie(res);
  res.json({ ok: true });
});
app.use("/admin-api", adminLimiter);

async function audit(action: string, target?: string, detail?: string) {
  await mutateDB((db) => {
    db.adminAudit.push({ id: randomUUID(), action, target, detail: cleanPlain(detail, 500) || undefined, createdAt: new Date().toISOString() });
    if (db.adminAudit.length > 5000) db.adminAudit.splice(0, db.adminAudit.length - 5000);
  });
}

app.get("/admin-api/users", requireAdmin, async (_req, res) => {
  const db = await readDB();
  res.json(db.users.map(({ passwordHash: _, sessionVersion: __, recentRatedOpponents: ___, ...user }) => user).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
});

app.post("/admin-api/users/:id/ban", requireAdmin, async (req, res) => {
  const reason = cleanPlain(req.body?.reason, 300) || "Suspension administrative";
  let found = false;
  await mutateDB((db) => {
    const user = db.users.find((entry) => entry.id === req.params.id);
    if (!user) return;
    found = true;
    user.bannedAt = new Date().toISOString();
    user.banReason = reason;
    user.sessionVersion = (user.sessionVersion || 0) + 1;
  });
  if (!found) return res.status(404).json({ error: "Joueur introuvable." });
  for (const socket of io.sockets.sockets.values()) {
    if (socket.data.userId === req.params.id) socket.disconnect(true);
  }
  await audit("user_ban", String(req.params.id), reason);
  res.json({ ok: true });
});

app.post("/admin-api/users/:id/unban", requireAdmin, async (req, res) => {
  let found = false;
  await mutateDB((db) => {
    const user = db.users.find((entry) => entry.id === req.params.id);
    if (!user) return;
    found = true;
    user.bannedAt = undefined;
    user.banReason = undefined;
  });
  if (!found) return res.status(404).json({ error: "Joueur introuvable." });
  await audit("user_unban", String(req.params.id));
  res.json({ ok: true });
});

app.get("/admin-api/problem-submissions", requireAdmin, async (_req, res) => {
  const db = await readDB();
  res.json(db.problemSubmissions.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
});

app.patch("/admin-api/problem-submissions/:id", requireAdmin, async (req, res) => {
  try {
    const db = await readDB();
    const current = db.problemSubmissions.find((submission) => submission.id === req.params.id);
    if (!current) return res.status(404).json({ error: "Proposition introuvable." });
    const problem = normalizeCommunityProblem(req.body?.problem || req.body, current.problem.id);
    const adminNote = cleanPlain(req.body?.adminNote, 1000) || undefined;
    await mutateDB((data) => {
      const submission = data.problemSubmissions.find((entry) => entry.id === req.params.id);
      if (!submission) return;
      submission.problem = problem;
      submission.adminNote = adminNote;
      submission.updatedAt = new Date().toISOString();
      if (submission.status === "approved") upsertApprovedProblem(problem);
    });
    await audit("problem_edit", String(req.params.id), problem.title);
    res.json({ ok: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message || "Modification invalide." });
  }
});

app.post("/admin-api/problem-submissions/:id/approve", requireAdmin, async (req, res) => {
  const db = await readDB();
  const current = db.problemSubmissions.find((submission) => submission.id === req.params.id);
  if (!current) return res.status(404).json({ error: "Proposition introuvable." });
  try {
    const validation = await judge(current.problem.solutionPython, "python", current.problem, current.problem.tests);
    if (!validation.passed) return res.status(400).json({ error: "La solution de référence ne passe pas tous les tests. Corrige le problème avant validation." });
  } catch (error: any) {
    return res.status(503).json({ error: `Validation impossible : ${error.message || "juge indisponible"}` });
  }
  await mutateDB((data) => {
    const submission = data.problemSubmissions.find((entry) => entry.id === req.params.id);
    if (!submission) return;
    submission.status = "approved";
    submission.updatedAt = new Date().toISOString();
    submission.adminNote = cleanPlain(req.body?.adminNote, 1000) || submission.adminNote;
  });
  upsertApprovedProblem(current.problem);
  await audit("problem_approve", current.id, current.problem.title);
  res.json({ ok: true });
});

app.post("/admin-api/problem-submissions/:id/reject", requireAdmin, async (req, res) => {
  const note = cleanPlain(req.body?.adminNote, 1000) || undefined;
  let problemId: string | undefined;
  await mutateDB((db) => {
    const submission = db.problemSubmissions.find((entry) => entry.id === req.params.id);
    if (!submission) return;
    problemId = submission.problem.id;
    submission.status = "rejected";
    submission.adminNote = note;
    submission.updatedAt = new Date().toISOString();
  });
  if (!problemId) return res.status(404).json({ error: "Proposition introuvable." });
  removeApprovedProblem(problemId);
  await audit("problem_reject", String(req.params.id), note);
  res.json({ ok: true });
});

app.get("/admin-api/reports", requireAdmin, async (_req, res) => {
  const db = await readDB();
  res.json(db.reports.slice().reverse());
});

app.post("/admin-api/reports/:id/resolve", requireAdmin, async (req, res) => {
  await mutateDB((db) => { const report = db.reports.find((entry) => entry.id === req.params.id); if (report) report.resolved = true; });
  await audit("report_resolve", String(req.params.id));
  res.json({ ok: true });
});

app.get("/admin-api/audit", requireAdmin, async (_req, res) => {
  const db = await readDB();
  res.json(db.adminAudit.slice(-300).reverse());
});

app.get("/admin-panel", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const nonce = randomBytes(18).toString("base64");
  res.setHeader("Content-Security-Policy", `default-src 'self'; script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`);
  res.type("html").send(`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Algo Arena administration</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}body{background:#050509;color:#eef1ff;font:13px ui-monospace,SFMono-Regular,Consolas,monospace;max-width:1280px;margin:30px auto;padding:18px}h1{color:#43eff7}h2{font-size:16px}.top,.tabs,.actions{display:flex;gap:8px;flex-wrap:wrap}.top{margin-bottom:18px}.tabs{margin-bottom:14px}input,textarea,select,button{background:#080b12;color:#eef1ff;border:1px solid #35405a;padding:8px;font:inherit}button{cursor:pointer}button.ok{color:#35f59a}button.bad{color:#ff8092}.tab.active{border-color:#43eff7;color:#43eff7}.panel{display:none}.panel.active{display:block}.row{border:1px solid #30394f;padding:12px;margin:8px 0}.row.banned{border-color:#ff667e}.meta{color:#8f9aaa;font-size:11px;margin:5px 0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.wide{grid-column:1/-1}textarea{min-height:86px;width:100%;resize:vertical}.field{display:grid;gap:4px}.field label{color:#8792a7;font-size:10px}.status{color:#b05cff}.table{display:grid;gap:5px}.userline{display:grid;grid-template-columns:1.2fr 1.4fr 1fr 90px 90px auto;gap:8px;align-items:center;border-bottom:1px solid #232b3a;padding:8px 4px}@media(max-width:800px){.grid{grid-template-columns:1fr}.userline{grid-template-columns:1fr}.wide{grid-column:auto}}
</style></head><body>
<h1>ALGO//ARENA ADMIN</h1>
<div class="top"><input id="secret" type="password" autocomplete="off" placeholder="secret admin"><button id="connect" class="ok">ouvrir</button><button id="disconnect">fermer</button><span id="state" class="meta"></span></div>
<div class="tabs"><button class="tab active" data-tab="users">joueurs</button><button class="tab" data-tab="problems">problèmes proposés</button><button class="tab" data-tab="reports">signalements</button><button class="tab" data-tab="audit">journal</button></div>
<section id="users" class="panel active"><div id="usersList"></div></section>
<section id="problems" class="panel"><div id="problemsList"></div></section>
<section id="reports" class="panel"><div id="reportsList"></div></section>
<section id="audit" class="panel"><div id="auditList"></div></section>
<script nonce="${nonce}">
const $=id=>document.getElementById(id),secret=$('secret'),state=$('state');
async function request(url,options={}){const headers={...(options.headers||{}),'Content-Type':'application/json'};return fetch(url,{...options,headers,credentials:'same-origin'});}
async function openAdmin(){const value=secret.value;if(!value){state.textContent='secret requis';return;}state.textContent='vérification';const r=await request('/admin-api/session',{method:'POST',body:JSON.stringify({secret:value})});secret.value='';if(!r.ok){state.textContent='accès refusé';return;}await loadAll();}
async function closeAdmin(){await request('/admin-api/session',{method:'DELETE'});state.textContent='session fermée';for(const id of ['usersList','problemsList','reportsList','auditList'])$(id).replaceChildren();}
async function restoreAdmin(){const r=await request('/admin-api/session');if(r.ok)await loadAll();}
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;}
function button(text,cls,fn){const b=el('button',text,cls);b.onclick=fn;return b;}
async function loadUsers(){const r=await request('/admin-api/users');if(!r.ok)throw new Error('accès refusé');const items=await r.json();const root=$('usersList');root.replaceChildren();for(const u of items){const row=el('div',undefined,'userline'+(u.bannedAt?' banned':''));row.append(el('strong',u.username),el('span',u.email),el('span',u.institution||'non renseigné'),el('span',String(u.totalLp)+' ELO'),el('span',String(u.gamesPlayed)+' parties'));const actions=el('div',undefined,'actions');if(u.bannedAt){actions.append(button('réactiver','ok',async()=>{await request('/admin-api/users/'+encodeURIComponent(u.id)+'/unban',{method:'POST',body:'{}'});loadUsers();}));}else{actions.append(button('bannir','bad',async()=>{const reason=prompt('Motif du bannissement :','Comportement contraire aux règles');if(reason===null)return;await request('/admin-api/users/'+encodeURIComponent(u.id)+'/ban',{method:'POST',body:JSON.stringify({reason})});loadUsers();}));}row.append(actions);root.append(row);}}
function problemEditor(s){const row=el('article',undefined,'row');const title=el('h2',s.problem.title+'  '+s.username);const meta=el('div',s.status+'  '+s.createdAt,'meta status');row.append(title,meta);const grid=el('div',undefined,'grid');const fields=[['title','titre'],['category','catégorie'],['difficulty','niveau'],['description','énoncé'],['inputSpec','entrée'],['outputSpec','sortie'],['constraints','contraintes'],['exampleInput','exemple entrée'],['exampleOutput','exemple sortie'],['solutionPython','solution Python']];const refs={};for(const [key,label] of fields){const wrap=el('div',undefined,'field '+(['description','inputSpec','outputSpec','constraints','solutionPython'].includes(key)?'wide':''));wrap.append(el('label',label));const input=['description','inputSpec','outputSpec','constraints','exampleInput','exampleOutput','solutionPython'].includes(key)?el('textarea'):el('input');input.value=s.problem[key]||'';refs[key]=input;wrap.append(input);grid.append(wrap);}const testsWrap=el('div',undefined,'field wide');testsWrap.append(el('label','tests JSON'));const tests=el('textarea');tests.value=JSON.stringify(s.problem.tests,null,2);testsWrap.append(tests);grid.append(testsWrap);const noteWrap=el('div',undefined,'field wide');noteWrap.append(el('label','note admin'));const note=el('textarea');note.value=s.adminNote||'';noteWrap.append(note);grid.append(noteWrap);row.append(grid);const actions=el('div',undefined,'actions');const payload=()=>({problem:{...s.problem,...Object.fromEntries(Object.entries(refs).map(([k,v])=>[k,v.value])),tests:JSON.parse(tests.value)},adminNote:note.value});actions.append(button('enregistrer','',async()=>{const r=await request('/admin-api/problem-submissions/'+encodeURIComponent(s.id),{method:'PATCH',body:JSON.stringify(payload())});alert(r.ok?'enregistré':(await r.json()).error);loadProblems();}),button('accepter','ok',async()=>{await request('/admin-api/problem-submissions/'+encodeURIComponent(s.id),{method:'PATCH',body:JSON.stringify(payload())});const r=await request('/admin-api/problem-submissions/'+encodeURIComponent(s.id)+'/approve',{method:'POST',body:JSON.stringify({adminNote:note.value})});alert(r.ok?'accepté':(await r.json()).error);loadProblems();}),button('refuser','bad',async()=>{await request('/admin-api/problem-submissions/'+encodeURIComponent(s.id)+'/reject',{method:'POST',body:JSON.stringify({adminNote:note.value})});loadProblems();}));row.append(actions);return row;}
async function loadProblems(){const r=await request('/admin-api/problem-submissions');if(!r.ok)throw new Error('accès refusé');const root=$('problemsList');root.replaceChildren();for(const s of await r.json())root.append(problemEditor(s));if(!root.children.length)root.textContent='aucune proposition';}
async function loadReports(){const r=await request('/admin-api/reports');if(!r.ok)throw new Error('accès refusé');const root=$('reportsList');root.replaceChildren();for(const item of await r.json()){const row=el('article',undefined,'row');row.append(el('div',item.type+'  '+item.createdAt+'  '+(item.username||'invité'),'meta'),el('div',item.message+(item.context?'\n'+item.context:'')));if(!item.resolved)row.append(button('marquer résolu','ok',async()=>{await request('/admin-api/reports/'+encodeURIComponent(item.id)+'/resolve',{method:'POST',body:'{}'});loadReports();}));root.append(row);}if(!root.children.length)root.textContent='aucun signalement';}
async function loadAudit(){const r=await request('/admin-api/audit');if(!r.ok)throw new Error('accès refusé');const root=$('auditList');root.replaceChildren();for(const item of await r.json())root.append(el('div',item.createdAt+'  '+item.action+'  '+(item.target||'')+'  '+(item.detail||''),'row'));}
async function loadAll(){try{state.textContent='chargement…';await Promise.all([loadUsers(),loadProblems(),loadReports(),loadAudit()]);state.textContent='connecté';}catch(e){state.textContent='accès refusé';}}
$('connect').onclick=openAdmin;$('disconnect').onclick=closeAdmin;secret.addEventListener('keydown',e=>{if(e.key==='Enter')openAdmin();});document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(b.dataset.tab).classList.add('active');});restoreAdmin();
</script></body></html>`);
});

const gameManager = new GameManager(io);
io.on("connection", (socket) => gameManager.attach(socket));

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webDist = path.resolve(__dirname, "../../../apps/web/dist");
if (fs.existsSync(webDist)) {
  app.use(express.static(webDist, { maxAge: process.env.NODE_ENV === "production" ? "1h" : 0, etag: true }));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/admin-panel") || req.path.startsWith("/admin-api/") || req.path.startsWith("/socket.io/")) return next();
    res.sendFile(path.join(webDist, "index.html"));
  });
}

async function bootstrap() {
  if (process.env.NODE_ENV === "production") {
    if (configuredOrigins.includes("*")) throw new Error("WEB_ORIGIN ne peut pas être * en production.");
    if (adminSecret.length < 32) throw new Error("ADMIN_SECRET doit contenir au moins 32 caractères en production.");
    if ((process.env.RUNNER_SHARED_SECRET || "").trim().length < 32) throw new Error("RUNNER_SHARED_SECRET doit contenir au moins 32 caractères en production.");
  }
  await refreshApprovedProblems();
  server.listen(port, "0.0.0.0", () => {
    console.log(`Algo Arena API :${port}`);
    if (process.env.NODE_ENV !== "production" && (process.env.JWT_SECRET || "").length < 32) console.warn("[sécurité] JWT_SECRET de développement : remplace-le avant mise en production.");
  });
}

bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});
