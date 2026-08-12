import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export type Language = "c" | "python" | "ocaml";
export type RunRequest = { language: Language; code: string; tests: Array<{ input: string }>; timeoutMs?: number };
export type TestResult = { i: number; stdout: string; stderr: string; timedOut: boolean; exitCode: number | null };

const MAX_OUTPUT = 256 * 1024;
const workRoot = process.env.RUNNER_WORK_ROOT || os.tmpdir();
const hostWorkRoot = process.env.RUNNER_HOST_WORK_ROOT || workRoot;

function imageFor(language: Language) {
  if (language === "c") return "algoarena-c:latest";
  if (language === "python") return "algoarena-python:latest";
  return "algoarena-ocaml:latest";
}
function filenameFor(language: Language) {
  if (language === "c") return "main.c";
  if (language === "python") return "main.py";
  return "main.ml";
}

async function runOne(language: Language, dir: string, hostDir: string, input: string, timeoutMs: number): Promise<Omit<TestResult, "i">> {
  return new Promise((resolve) => {
    const containerName = `adc-${randomUUID().slice(0, 12)}`;
    const killContainer = () => {
      const killer = spawn("docker", ["kill", containerName], { stdio: "ignore" });
      killer.unref();
    };
    const args = [
      "run", "--rm", "-i", "--name", containerName,
      "--network", "none",
      "--read-only",
      "--cap-drop", "ALL",
      "--security-opt", "no-new-privileges",
      "--memory", "128m",
      "--memory-swap", "128m",
      "--cpus", "0.60",
      "--pids-limit", "64",
      "--ulimit", "nofile=64:64",
      "--user", "65534:65534",
      "--tmpfs", "/tmp:rw,size=64m,mode=1777",
      "-e", "HOME=/tmp",
      "-v", `${hostDir}:/work:ro`,
      imageFor(language)
    ];
    const child = spawn("docker", args, { stdio: ["pipe", "pipe", "pipe"] });
    let stdout = Buffer.alloc(0);
    let stderr = Buffer.alloc(0);
    let timedOut = false;
    let settled = false;

    const append = (current: Buffer, chunk: Buffer) => Buffer.concat([current, chunk]).subarray(0, MAX_OUTPUT);
    child.stdout.on("data", (chunk: Buffer) => {
      stdout = append(stdout, chunk);
      if (stdout.length >= MAX_OUTPUT) { killContainer(); child.kill("SIGKILL"); }
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr = append(stderr, chunk);
      if (stderr.length >= MAX_OUTPUT) { killContainer(); child.kill("SIGKILL"); }
    });
    child.on("error", (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ stdout: "", stderr: err.message, timedOut: false, exitCode: null });
    });
    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ stdout: stdout.toString("utf8"), stderr: stderr.toString("utf8"), timedOut, exitCode: code });
    });
    child.stdin.end(input);

    const timer = setTimeout(() => {
      timedOut = true;
      killContainer();
      child.kill("SIGKILL");
    }, timeoutMs);
  });
}

export async function runInSandbox(req: RunRequest) {
  if (!["c", "python", "ocaml"].includes(req.language)) throw new Error("Langage non pris en charge.");
  if (!Array.isArray(req.tests) || req.tests.length > 20) throw new Error("Trop de tests.");
  if (Buffer.byteLength(req.code || "", "utf8") > 100_000) throw new Error("Code trop volumineux.");
  const timeoutMs = Math.max(250, Math.min(Number(req.timeoutMs || 2200), 5000));
  await fs.mkdir(workRoot, { recursive: true });
  const dir = await fs.mkdtemp(path.join(workRoot, "algoarena-"));
  const hostDir = path.join(hostWorkRoot, path.basename(dir));
  try {
    await fs.writeFile(path.join(dir, filenameFor(req.language)), req.code, { encoding: "utf8", mode: 0o644 });
    await fs.chmod(dir, 0o755);
    const tests: TestResult[] = [];
    for (let i = 0; i < req.tests.length; i++) {
      const result = await runOne(req.language, dir, hostDir, String(req.tests[i]?.input || "").slice(0, 100_000), timeoutMs);
      tests.push({ i, ...result });
    }
    return { ok: tests.every((t) => !t.timedOut && t.exitCode === 0), tests };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}
