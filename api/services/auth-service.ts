import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import type { User } from "@db/schema";
import { env } from "../lib/core/env";

export type PublicUser = Omit<User, "passwordHash">;

export type AuthJwtPayload = {
  sub: string;
  username: string;
  role: "user" | "admin" | "moderator";
};

function getJwtSecretKey(): Uint8Array {
  return new TextEncoder().encode(env.appSecret);
}

/**
 * Hashes a plaintext password using scrypt with a random 16-byte salt.
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

/**
 * Verifies a plaintext password against a stored `salt:hash` string in constant time.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;

  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const expected = Buffer.from(keyHex, "hex");
    const actual = scryptSync(password, salt, 64);
    if (expected.length !== actual.length) return false;
    return timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

/**
 * Signs a stateless HS256 JWT for the authenticated xDebates user.
 */
export async function signAuthToken(payload: AuthJwtPayload): Promise<string> {
  return new SignJWT({
    username: payload.username,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuer(env.appId)
    .setIssuedAt()
    .setExpirationTime(env.jwtExpiresIn)
    .sign(getJwtSecretKey());
}

/**
 * Verifies a JWT token and extracts the authenticated subject claims.
 */
export async function verifyAuthToken(token: string): Promise<AuthJwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      issuer: env.appId,
    });
    if (!payload.sub || typeof payload.username !== "string") {
      return null;
    }
    const role =
      payload.role === "admin" || payload.role === "moderator" ? payload.role : "user";
    return {
      sub: payload.sub,
      username: payload.username,
      role,
    };
  } catch {
    return null;
  }
}

/**
 * Strips sensitive credential fields before returning user data to clients.
 */
export function sanitizeUser(user: User): PublicUser {
  const { passwordHash: _removed, ...safeUser } = user;
  void _removed;
  return safeUser;
}
