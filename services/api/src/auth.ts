import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { getUserSessionState } from "./db/database.js";

const configuredSecret = process.env.JWT_SECRET?.trim();
if (process.env.NODE_ENV === "production" && (!configuredSecret || configuredSecret.length < 32)) {
  throw new Error("JWT_SECRET doit contenir au moins 32 caractères en production.");
}
const secret = configuredSecret || "dev-only-change-this-secret-before-production";
const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-algoarena_session" : "algoarena_session";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export type VerifiedSession = { userId: string; sessionVersion: number };

export function signToken(userId: string, sessionVersion = 0) {
  return jwt.sign({ sub: userId, sv: sessionVersion, aud: "algoarena-web", iss: "algoarena-api" }, secret, {
    expiresIn: MAX_AGE_SECONDS,
    algorithm: "HS256"
  });
}

export function verifyTokenPayload(token?: string): VerifiedSession | undefined {
  if (!token) return undefined;
  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      audience: "algoarena-web",
      issuer: "algoarena-api"
    }) as jwt.JwtPayload;
    if (typeof payload.sub !== "string") return undefined;
    const sessionVersion = Number.isInteger(payload.sv) && Number(payload.sv) >= 0 ? Number(payload.sv) : 0;
    return { userId: payload.sub, sessionVersion };
  } catch {
    return undefined;
  }
}

function parseCookies(header?: string) {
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

export function tokenFromRequest(req: Request) {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7);
  return parseCookies(req.headers.cookie)[SESSION_COOKIE];
}

export function tokenFromCookieHeader(cookieHeader?: string) {
  return parseCookies(cookieHeader)[SESSION_COOKIE];
}

export function setSessionCookie(res: Response, token: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}`);
}

export function clearSessionCookie(res: Response) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax${secure}`);
}

async function authenticate(token?: string) {
  const session = verifyTokenPayload(token);
  if (!session) return undefined;
  const state = await getUserSessionState(session.userId);
  if (!state || state.banned || state.sessionVersion !== session.sessionVersion) return undefined;
  return session;
}

export type AuthRequest = Request & { userId?: string; sessionVersion?: number };

export async function optionalAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const session = await authenticate(tokenFromRequest(req));
  if (!session) {
    req.userId = undefined;
    req.sessionVersion = undefined;
    return next();
  }
  req.userId = session.userId;
  req.sessionVersion = session.sessionVersion;
  next();
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const session = await authenticate(tokenFromRequest(req));
  if (!session) {
    clearSessionCookie(res);
    return res.status(401).json({ error: "Authentification requise ou session expirée." });
  }
  req.userId = session.userId;
  req.sessionVersion = session.sessionVersion;
  next();
}
