import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Problem } from "../types.js";

export type DBUser = {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  totalLp: number;
  weeklyLp: number;
  peakLp: number;
  ratingGames: number;
  sessionVersion: number;
  recentRatedOpponents: Array<{ userId: string; at: number }>;
  gamesPlayed: number;
  gamesWon: number;
  streak: number;
  level: "pre_bac" | "post_bac";
  institution?: string;
  bannedAt?: string;
  banReason?: string;
  createdAt: string;
};

export type DBReport = {
  id: string;
  type: "bug" | "problem" | "player";
  message: string;
  context?: string;
  userId?: string;
  username?: string;
  resolved: boolean;
  createdAt: string;
};

export type ProblemSubmissionStatus = "pending" | "approved" | "rejected";

export type DBProblemSubmission = {
  id: string;
  userId: string;
  username: string;
  status: ProblemSubmissionStatus;
  problem: Problem;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
};

export type DBAdminAudit = {
  id: string;
  action: string;
  target?: string;
  detail?: string;
  createdAt: string;
};

export type DB = {
  users: DBUser[];
  reports: DBReport[];
  problemSubmissions: DBProblemSubmission[];
  adminAudit: DBAdminAudit[];
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = process.env.DB_PATH || path.resolve(__dirname, "../../data/db.json");
let queue = Promise.resolve();
let cache: DB | null = null;

function normalize(raw: Partial<DB> | undefined): DB {
  const users = Array.isArray(raw?.users) ? raw!.users.map((user: any) => ({
    ...user,
    totalLp: Number.isFinite(user.totalLp) ? user.totalLp : 1000,
    weeklyLp: Number.isFinite(user.weeklyLp) ? user.weeklyLp : 0,
    peakLp: Number.isFinite(user.peakLp) ? user.peakLp : (Number.isFinite(user.totalLp) ? user.totalLp : 1000),
    ratingGames: Number.isFinite(user.ratingGames) ? user.ratingGames : 0,
    sessionVersion: Number.isFinite(user.sessionVersion) ? user.sessionVersion : 0,
    recentRatedOpponents: Array.isArray(user.recentRatedOpponents) ? user.recentRatedOpponents.filter((entry: any) => typeof entry?.userId === "string" && Number.isFinite(entry?.at)).slice(-80) : [],
    gamesPlayed: Number.isFinite(user.gamesPlayed) ? user.gamesPlayed : 0,
    gamesWon: Number.isFinite(user.gamesWon) ? user.gamesWon : 0,
    streak: Number.isFinite(user.streak) ? user.streak : 0
  })) as DBUser[] : [];

  return {
    users,
    reports: Array.isArray(raw?.reports) ? raw!.reports : [],
    problemSubmissions: Array.isArray(raw?.problemSubmissions) ? raw!.problemSubmissions : [],
    adminAudit: Array.isArray(raw?.adminAudit) ? raw!.adminAudit : []
  };
}

async function ensure(): Promise<DB> {
  if (cache) return cache;
  try {
    cache = normalize(JSON.parse(await fs.readFile(dataPath, "utf8")));
  } catch (error: any) {
    if (error?.code !== "ENOENT") {
      throw new Error(`Impossible de charger la base Algo Arena sans risque de perte de données : ${error?.message || error}`);
    }
    cache = normalize(undefined);
    await fs.mkdir(path.dirname(dataPath), { recursive: true });
    await fs.writeFile(dataPath, JSON.stringify(cache, null, 2), { mode: 0o600 });
  }
  return cache!;
}

async function persist() {
  const db = await ensure();
  const tmp = `${dataPath}.tmp`;
  await fs.mkdir(path.dirname(dataPath), { recursive: true });
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
  await fs.rename(tmp, dataPath);
}

export async function readDB() { return ensure(); }

export function mutateDB(mutator: (db: DB) => void | Promise<void>) {
  const operation = queue.catch(() => undefined).then(async () => {
    const db = await ensure();
    await mutator(db);
    await persist();
  });
  queue = operation.catch((error) => {
    console.error("[db] mutation échouée", error);
  });
  return operation;
}


export async function getUserSessionState(id?: string) {
  if (!id) return undefined;
  const db = await ensure();
  const user = db.users.find((entry) => entry.id === id);
  if (!user) return undefined;
  return { banned: !!user.bannedAt, sessionVersion: user.sessionVersion || 0 };
}

export async function isUserSessionValid(id?: string, sessionVersion = 0) {
  if (!id) return true;
  const state = await getUserSessionState(id);
  return !!state && !state.banned && state.sessionVersion === sessionVersion;
}

export async function publicUser(id: string) {
  const db = await ensure();
  const u = db.users.find((x) => x.id === id);
  if (!u) return null;
  const { passwordHash: _, bannedAt: __, banReason: ___, sessionVersion: ____, recentRatedOpponents: _____, ...safe } = u;
  return safe;
}
