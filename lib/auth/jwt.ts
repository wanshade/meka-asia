import { createHmac, timingSafeEqual } from "node:crypto";
import type { AppRole } from "./current-user";

export type SessionJwtPayload = {
  sub: string;
  sid: string;
  role: AppRole;
  email: string;
  name: string;
  exp: number;
};

const header = { alg: "HS256", typ: "JWT" } as const;

function encodeJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function sign(input: string, secret: string): string {
  return createHmac("sha256", secret).update(input).digest("base64url");
}

function isAppRole(value: unknown): value is AppRole {
  return value === "customer" || value === "sales" || value === "admin";
}

export function getJwtSecret(env: Record<string, string | undefined> = process.env): string {
  const secret = env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required for session cookies.");
  return secret;
}

export function signJwt(payload: SessionJwtPayload, secret: string): string {
  const unsigned = `${encodeJson(header)}.${encodeJson(payload)}`;
  return `${unsigned}.${sign(unsigned, secret)}`;
}

export function verifyJwt(
  token: string,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): SessionJwtPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, signature] = parts;
  const unsigned = `${encodedHeader}.${encodedPayload}`;
  const expected = sign(unsigned, secret);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object") return null;
  const value = parsed as Partial<SessionJwtPayload>;
  if (typeof value.sub !== "string") return null;
  if (typeof value.sid !== "string") return null;
  if (!isAppRole(value.role)) return null;
  if (typeof value.email !== "string") return null;
  if (typeof value.name !== "string") return null;
  if (typeof value.exp !== "number" || value.exp <= nowSeconds) return null;

  return { sub: value.sub, sid: value.sid, role: value.role, email: value.email, name: value.name, exp: value.exp };
}
