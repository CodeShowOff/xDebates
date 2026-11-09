import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { eq, or } from "drizzle-orm";
import * as schema from "@db/schema";
import { Session } from "@contracts/constants";
import { createRouter, publicQuery, authedQuery } from "../core/middleware";
import { getDb } from "../queries/connection";
import { findUserByIdentifier } from "../queries/users";
import {
  buildSetCookieHeader,
  getSessionCookieOptions,
} from "../lib/core/cookies";
import {
  hashPassword,
  verifyPassword,
  signAuthToken,
  sanitizeUser,
} from "../services/auth-service";

const registerInputSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be 20 characters or fewer")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  email: z.string().trim().email("Please enter a valid email address").max(320),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
  displayName: z.string().trim().min(1).max(100).optional(),
});

const loginInputSchema = z.object({
  identifier: z.string().trim().min(1, "Email or username is required"),
  password: z.string().min(1, "Password is required"),
});

export const authRouter = createRouter({
  me: authedQuery.query((opts) => opts.ctx.user),

  register: publicQuery
    .input(registerInputSchema)
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const normalizedEmail = input.email.toLowerCase();
      const normalizedUsername = input.username;

      const existing = await db
        .select({ id: schema.users.id, email: schema.users.email, username: schema.users.username })
        .from(schema.users)
        .where(
          or(
            eq(schema.users.email, normalizedEmail),
            eq(schema.users.username, normalizedUsername)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        const match = existing[0];
        if (match.email?.toLowerCase() === normalizedEmail) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "An account with this email already exists.",
          });
        }
        throw new TRPCError({
          code: "CONFLICT",
          message: "This username is already taken.",
        });
      }

      const passwordHash = hashPassword(input.password);
      const displayName = input.displayName || normalizedUsername;

      const [result] = await db.insert(schema.users).values({
        username: normalizedUsername,
        email: normalizedEmail,
        passwordHash,
        displayName,
        role: "user",
        lastLoginAt: new Date(),
      });

      const createdUsers = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.id, result.insertId))
        .limit(1);

      const user = createdUsers[0];
      if (!user) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to load newly created user.",
        });
      }

      const token = await signAuthToken({
        sub: String(user.id),
        username: user.username,
        role: user.role,
      });

      const cookieHeader = buildSetCookieHeader(Session.cookieName, token, {
        ...getSessionCookieOptions(ctx.req.headers),
        maxAge: Session.maxAgeMs / 1000,
      });
      ctx.resHeaders.append("Set-Cookie", cookieHeader);

      return {
        user: sanitizeUser(user),
        token,
      };
    }),

  login: publicQuery
    .input(loginInputSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await findUserByIdentifier(input.identifier);
      if (!user || !verifyPassword(input.password, user.passwordHash)) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email/username or password.",
        });
      }

      if (!user.isActive) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "This account has been deactivated.",
        });
      }

      await getDb()
        .update(schema.users)
        .set({ lastLoginAt: new Date() })
        .where(eq(schema.users.id, user.id));

      const token = await signAuthToken({
        sub: String(user.id),
        username: user.username,
        role: user.role,
      });

      const cookieHeader = buildSetCookieHeader(Session.cookieName, token, {
        ...getSessionCookieOptions(ctx.req.headers),
        maxAge: Session.maxAgeMs / 1000,
      });
      ctx.resHeaders.append("Set-Cookie", cookieHeader);

      return {
        user: sanitizeUser(user),
        token,
      };
    }),

  logout: publicQuery.mutation(({ ctx }) => {
    const clearHeader = buildSetCookieHeader(Session.cookieName, "", {
      ...getSessionCookieOptions(ctx.req.headers),
      maxAge: 0,
    });
    ctx.resHeaders.append("Set-Cookie", clearHeader);
    return { success: true };
  }),
});
