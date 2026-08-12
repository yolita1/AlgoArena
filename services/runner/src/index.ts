import express from "express";
import { timingSafeEqual } from "node:crypto";
import { rateLimit } from "express-rate-limit";
import { runInSandbox, type RunRequest } from "./runSandbox.js";

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "127.0.0.1";
const sharedSecret = process.env.RUNNER_SHARED_SECRET?.trim() || "";
const maxConcurrent = Math.max(1, Math.min(Number(process.env.RUNNER_MAX_CONCURRENT || 4), 12));
let activeRuns = 0;

if (process.env.NODE_ENV === "production" && sharedSecret.length < 24) {
  throw new Error("RUNNER_SHARED_SECRET doit être défini en production.");
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "120kb", strict: true }));
app.use(rateLimit({ windowMs: 60_000, limit: 90, standardHeaders: "draft-7", legacyHeaders: false }));
app.get("/health", (_req, res) => res.json({ ok: true, service: "algoarena-runner", activeRuns, maxConcurrent }));
function runnerAuthorized(value: unknown) {
  if (!sharedSecret) return process.env.NODE_ENV !== "production";
  const supplied = Buffer.from(String(value || ""));
  const expected = Buffer.from(sharedSecret);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

app.post("/run", async (req, res) => {
  if (!runnerAuthorized(req.headers["x-runner-secret"])) return res.status(401).json({ error: "Non autorisé." });
  if (activeRuns >= maxConcurrent) return res.status(429).json({ error: "Runner occupé. Réessaie dans quelques secondes." });
  const payload = req.body as Partial<RunRequest>;
  if (!payload.language || typeof payload.code !== "string" || !Array.isArray(payload.tests)) return res.status(400).json({ error: "Payload invalide." });
  activeRuns += 1;
  try {
    res.json(await runInSandbox(payload as RunRequest));
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Erreur du runner." });
  } finally {
    activeRuns -= 1;
  }
});
app.listen(port, host, () => console.log(`Algo Arena runner ${host}:${port}`));
