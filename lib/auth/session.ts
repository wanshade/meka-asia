import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "../../db";
import { sessions } from "../../db/schema";
import type { AppRole } from "./current-user";
import { getJwtSecret, signJwt } from "./jwt";

export const sessionCookieName = process.env.SESSION_COOKIE_NAME ?? "meka_session";
const sessionDays = 7;
const sessionSeconds = sessionDays * 24 * 60 * 60;

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(user: { id: string; role: AppRole; email: string; name: string }): Promise<void> {
  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + sessionSeconds * 1000);
  const token = signJwt(
    {
      sub: user.id,
      sid: sessionId,
      role: user.role,
      email: user.email,
      name: user.name,
      exp: Math.floor(expiresAt.getTime() / 1000),
    },
    getJwtSecret(),
  );

  await db.insert(sessions).values({
    id: sessionId,
    userId: user.id,
    tokenHash: hashSessionToken(token),
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionSeconds,
    expires: expiresAt,
  });
}

export async function deleteCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, hashSessionToken(token)));
  }
  cookieStore.delete(sessionCookieName);
}
