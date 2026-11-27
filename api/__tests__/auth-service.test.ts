import { describe, expect, it } from "vitest";
import {
  hashPassword,
  verifyPassword,
  signAuthToken,
  verifyAuthToken,
  sanitizeUser,
} from "../services/auth-service";
import type { User } from "@db/schema";

describe("Manual Auth & JWT Service", () => {
  it("hashes and verifies passwords with unique random salts", () => {
    const firstHash = hashPassword("StrongPass#2026");
    const secondHash = hashPassword("StrongPass#2026");

    expect(firstHash).not.toBe(secondHash);
    expect(firstHash.split(":")).toHaveLength(2);
    expect(verifyPassword("StrongPass#2026", firstHash)).toBe(true);
    expect(verifyPassword("WrongPass#2026", firstHash)).toBe(false);
    expect(verifyPassword("StrongPass#2026", "malformed-hash")).toBe(false);
  });

  it("signs and verifies JWT payloads cleanly", async () => {
    const token = await signAuthToken({
      sub: "42",
      username: "utkarsh_b",
      role: "admin",
    });

    const decoded = await verifyAuthToken(token);
    expect(decoded).toEqual({
      sub: "42",
      username: "utkarsh_b",
      role: "admin",
    });
  });

  it("rejects tampered or malformed JWT tokens", async () => {
    const token = await signAuthToken({
      sub: "7",
      username: "shubham_k",
      role: "user",
    });

    const parts = token.split(".");
    const tampered = `${parts[0]}.${parts[1]}.invalid_signature`;
    expect(await verifyAuthToken(tampered)).toBeNull();
    expect(await verifyAuthToken("not-a-jwt")).toBeNull();
  });

  it("strips passwordHash from sanitized user objects", () => {
    const now = new Date();
    const user: User = {
      id: 1,
      username: "vansh_j",
      email: "vansh@example.com",
      passwordHash: "salt:secret",
      displayName: "Vansh Jindal",
      avatarUrl: null,
      bio: null,
      role: "user",
      isActive: true,
      overallReputation: 1,
      followersCount: 0,
      followingCount: 0,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };

    const safe = sanitizeUser(user);
    expect("passwordHash" in safe).toBe(false);
    expect(safe.username).toBe("vansh_j");
    expect(safe.email).toBe("vansh@example.com");
  });
});
