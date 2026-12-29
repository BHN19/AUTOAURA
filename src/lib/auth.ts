import "server-only";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

const COOKIE_NAME = "aura_session";
const MAX_AGE_SECONDS = 60 * 60 * 8;

export type Session = { adminId: string; username: string };

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

let cachedDummyHash: Promise<string> | undefined;
function dummyHash() {
  cachedDummyHash ??= bcrypt.hash("not-a-real-password", 12);
  return cachedDummyHash;
}

export async function verifyCredentials(username: string, password: string) {
  const admin = await db.admin.findFirst({
    where: { username: { equals: username.trim(), mode: "insensitive" } },
  });
  // Compare against a dummy hash when the user is missing to keep timing similar.
  const hash = admin?.passwordHash ?? (await dummyHash());
  const ok = await bcrypt.compare(password, hash);
  return ok && admin ? admin : null;
}

export async function createSession(admin: { id: string; username: string }) {
  const token = await new SignJWT({ username: admin.username })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(admin.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(secretKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
    });
    if (!payload.sub || typeof payload.username !== "string") return null;
    return { adminId: payload.sub, username: payload.username };
  } catch {
    return null;
  }
}
