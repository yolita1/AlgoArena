import fs from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";

function readEnv(file) {
  if (!fs.existsSync(file)) return {};
  const values = {};
  for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const index = line.indexOf("=");
    if (index <= 0) continue;
    const key = line.slice(0, index).trim();
    let value = line.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

const root = process.cwd();
const baseEnv = { ...process.env, ...readEnv(path.join(root, ".env")) };

// Important:
// .env contient PORT=3000 pour l'API. Le runner ne doit PAS hériter de ce PORT,
// sinon API et runner essaient tous les deux d'écouter sur 3000.
const jobs = [
  {
    name: "WEB",
    args: ["run", "dev", "-w", "apps/web"],
    env: { ...baseEnv }
  },
  {
    name: "API",
    args: ["run", "dev", "-w", "services/api"],
    env: {
      ...baseEnv,
      PORT: baseEnv.API_PORT || baseEnv.PORT || "3000"
    }
  },
  {
    name: "RUNNER",
    args: ["run", "dev", "-w", "services/runner"],
    env: {
      ...baseEnv,
      PORT: baseEnv.RUNNER_PORT || "4000"
    }
  }
];

const children = [];
let stopping = false;

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (!child.killed) child.kill("SIGTERM");
  }
  setTimeout(() => process.exit(code), 120).unref();
}

for (const job of jobs) {
  const child = spawn("npm", job.args, {
    cwd: root,
    env: job.env,
    stdio: ["inherit", "pipe", "pipe"]
  });

  children.push(child);

  const pipe = (stream, target) =>
    stream.on("data", (chunk) => target.write(`[${job.name}] ${chunk}`));

  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);

  child.on("error", (error) => {
    console.error(`[${job.name}]`, error);
    stop(1);
  });

  child.on("exit", (code, signal) => {
    if (!stopping && (code !== 0 || signal)) {
      console.error(`[${job.name}] arrêté (${signal || code})`);
      stop(code || 1);
    }
  });
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
