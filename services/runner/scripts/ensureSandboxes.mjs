import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const languages = ["c", "python", "ocaml"];

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: "inherit", ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

const dockerCheck = spawnSync("docker", ["info"], { stdio: "ignore" });
if (dockerCheck.status !== 0) {
  console.error("[runner] Docker n'est pas disponible. Lance Docker puis relance npm run dev.");
  process.exit(1);
}

for (const language of languages) {
  const image = `algoarena-${language}:latest`;
  const check = spawnSync("docker", ["image", "inspect", image], { stdio: "ignore" });
  if (check.status === 0) continue;
  console.log(`[runner] construction de ${image}...`);
  run("docker", ["build", "-t", image, path.join(root, "sandboxes", language)]);
}
