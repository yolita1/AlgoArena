import type { InstitutionRanking, ProblemProposal, ProblemSubmission, ProblemSummary, User } from "./types";

const explicit = import.meta.env.VITE_API_URL?.trim();
export const API_URL = explicit || "";
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

function headers(json = true) {
  const value: Record<string, string> = { "X-Requested-With": "AlgoArena" };
  if (json) value["Content-Type"] = "application/json";
  return value;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { credentials: "include", ...init });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Erreur HTTP ${res.status}`);
  }
  return res.json();
}

export async function getProblems(): Promise<ProblemSummary[]> {
  return apiFetch<ProblemSummary[]>("/api/problems");
}

export async function getLeaderboard(): Promise<User[]> {
  return apiFetch<User[]>("/api/leaderboard");
}

export async function getInstitutionLeaderboard(): Promise<InstitutionRanking[]> {
  return apiFetch<InstitutionRanking[]>("/api/leaderboard/institutions");
}

export async function register(username: string, email: string, password: string, institution?: string) {
  return apiFetch<{ user: User }>("/api/auth/register", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ username, email, password, institution })
  });
}

export async function login(email: string, password: string) {
  return apiFetch<{ user: User }>("/api/auth/login", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ email, password })
  });
}

export async function logoutRequest() {
  return apiFetch<{ ok: true }>("/api/auth/logout", { method: "POST", headers: headers() });
}

export async function me() {
  return apiFetch<User>("/api/auth/me");
}

export async function report(type: "bug" | "problem" | "player", message: string, context?: string) {
  return apiFetch<{ ok: true }>("/api/reports", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ type, message, context })
  });
}

export async function updateInstitution(institution: string) {
  return apiFetch<User>("/api/auth/me/institution", {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify({ institution })
  });
}

export async function updateProfile(payload: {
  username: string;
  email: string;
  institution?: string;
  currentPassword?: string;
  newPassword?: string;
}) {
  return apiFetch<User>("/api/auth/me/profile", {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify(payload)
  });
}

export async function submitProblem(proposal: ProblemProposal) {
  return apiFetch<{ id: string; status: "pending" }>("/api/problem-submissions", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(proposal)
  });
}

export async function getMyProblemSubmissions() {
  return apiFetch<ProblemSubmission[]>("/api/problem-submissions/mine");
}
