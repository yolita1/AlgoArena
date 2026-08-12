import type { Language, Problem, TestCase } from "../types.js";

const runnerUrl = process.env.RUNNER_URL || "http://localhost:4000";
const runnerSecret = process.env.RUNNER_SHARED_SECRET?.trim() || "";

export type JudgeLine = { i: number; passed: boolean; stdout: string; stderr: string; timedOut: boolean };
export type JudgeResult = { results: JudgeLine[]; totalTests: number; passedTests: number; timeMs: number; passed: boolean };

function tokenize(s: string) {
  const trimmed = (s ?? "").trim();
  return trimmed ? trimmed.split(/\s+/) : [];
}
function sameOutput(a: string, b: string) {
  const x = tokenize(a), y = tokenize(b);
  return x.length === y.length && x.every((v, i) => v === y[i]);
}

export async function judge(code: string, language: Language, problem: Problem, tests: TestCase[]): Promise<JudgeResult> {
  const started = Date.now();
  const controller = new AbortController();
  const externalTimeout = setTimeout(() => controller.abort(), Math.max(5000, tests.length * 3500));
  try {
    const response = await fetch(`${runnerUrl}/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(runnerSecret ? { "X-Runner-Secret": runnerSecret } : {}) },
      body: JSON.stringify({ language, code, tests: tests.map((t) => ({ input: t.input })), timeoutMs: 2200 }),
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`Runner HTTP ${response.status}`);
    const data = await response.json() as any;
    if (!Array.isArray(data.tests)) throw new Error("Réponse du runner invalide.");
    const results: JudgeLine[] = tests.map((t, i) => {
      const r = data.tests[i] || {};
      return {
        i,
        passed: !r.timedOut && r.exitCode === 0 && sameOutput(r.stdout || "", t.output),
        stdout: String(r.stdout || "").slice(0, 4000),
        stderr: String(r.stderr || "").slice(0, 4000),
        timedOut: !!r.timedOut
      };
    });
    return { results, totalTests: tests.length, passedTests: results.filter((r) => r.passed).length, timeMs: Date.now() - started, passed: results.every((r) => r.passed) };
  } finally {
    clearTimeout(externalTimeout);
  }
}

export function complexityHint(code: string, language: Language) {
  const compact = code.replace(/\/\/.*|#.*|\(\*[\s\S]*?\*\)/g, " ");
  const loopTokens = language === "python" ? (compact.match(/\b(for|while)\b/g) || []).length : language === "c" ? (compact.match(/\b(for|while)\s*\(/g) || []).length : (compact.match(/\b(for|while)\b/g) || []).length;
  if (/sort|sorted|List\.sort|qsort/.test(compact)) return "≈ O(n log n)";
  if (loopTokens >= 3) return "≈ O(n³) ou plus";
  if (loopTokens === 2) return "≈ O(n²)";
  if (loopTokens === 1) return "≈ O(n)";
  return "≈ O(1) / récursif";
}
