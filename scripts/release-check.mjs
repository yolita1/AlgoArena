import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const forbiddenDash = /[\u2014\u2013\u2212\u2011]/u;
const textExtensions = new Set([".ts", ".tsx", ".js", ".mjs", ".json", ".md", ".html", ".css", ".yml", ".yaml"]);
const ignored = new Set(["node_modules", "dist", ".git"]);
const errors = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (textExtensions.has(path.extname(entry.name))) {
      const text = fs.readFileSync(full, "utf8");
      if (forbiddenDash.test(text)) errors.push(`Tiret long détecté dans ${path.relative(root, full)}`);
    }
  }
}
walk(root);

const gitignorePath = path.join(root, ".gitignore");
const gitignore = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, "utf8") : "";
if (!gitignore.split(/\r?\n/).some((line) => line.trim() === ".env")) {
  errors.push(".gitignore doit ignorer explicitement .env.");
}
try {
  const tracked = execFileSync("git", ["ls-files", ".env"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  if (tracked) errors.push("Le fichier .env est suivi par Git et doit être retiré de l'index.");
} catch {
  // Le contrôle reste utilisable avant git init.
}

const problemSources = [
  fs.readFileSync(path.join(root, "services/api/src/problems.ts"), "utf8"),
  fs.readFileSync(path.join(root, "services/api/src/generatedProblems.ts"), "utf8")
].join("\n");

const ids = [...problemSources.matchAll(/(?:(?<![A-Za-z])id|"id")\s*:\s*["']([^"']+)["']/g)].map((match) => match[1]);
const titles = [...problemSources.matchAll(/(?:(?<![A-Za-z])title|"title")\s*:\s*["']([^"']+)["']/g)].map((match) => match[1]);
const difficulties = [...problemSources.matchAll(/(?:(?<![A-Za-z])difficulty|"difficulty")\s*:\s*["']([^"']+)["']/g)].map((match) => match[1]);

function duplicates(values) {
  const seen = new Set();
  return [...new Set(values.filter((value) => seen.has(value) || !seen.add(value)))];
}

if (ids.length !== 150) errors.push(`150 problèmes intégrés attendus, ${ids.length} détectés.`);
const duplicateIds = duplicates(ids);
const duplicateTitles = duplicates(titles.map((title) => title.toLocaleLowerCase("fr")));
if (duplicateIds.length) errors.push(`IDs de problèmes dupliqués : ${duplicateIds.join(", ")}`);
if (duplicateTitles.length) errors.push(`Titres de problèmes dupliqués : ${duplicateTitles.join(", ")}`);

const counts = Object.fromEntries(["pre_bac", "bac_nsi", "post_bac"].map((difficulty) => [difficulty, difficulties.filter((value) => value === difficulty).length]));
for (const [difficulty, count] of Object.entries(counts)) {
  if (count !== 50) errors.push(`${difficulty} doit contenir 50 problèmes, ${count} détectés.`);
}

if (errors.length) {
  console.error("Échec du contrôle de release :");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Contrôle de release OK");
console.log(`Problèmes intégrés : ${ids.length}, Lycée ${counts.pre_bac}, Bac NSI ${counts.bac_nsi}, Prépa ${counts.post_bac}`);
console.log("Aucun tiret long détecté, .env ignoré par Git, aucun doublon d'ID ou de titre.");
