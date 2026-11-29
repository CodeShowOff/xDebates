# xDebates

xDebates is a structured, evidence-led online debate platform built with React, Vite, Hono, tRPC, MySQL (Drizzle ORM), and optional Redis rate limiting.

## Current Milestone Scope

- **Database Layer (`db/`)**: Drizzle ORM MySQL schema definitions (`users`, `follows`, `badges`, `user_badges`, `debates`, `debate_participants`, `arguments`, `notifications`), relations, and initial SQL migration.
- **Manual Authentication & JWT (`api/services/auth-service.ts`, `api/routes/auth-router.ts`)**:
  - Salted `scrypt` password hashing with constant-time verification (`timingSafeEqual`).
  - HS256 JWT issuance and verification via `jose`, stored in HTTP-only `xdebates_sid` cookies with `Bearer` token fallback and CSRF protection.
- **Core APIs & Pages (`api/routes/`, `src/pages/`)**:
  - `auth`, `user`, `notification`, `leaderboard`, `debate`, and `argument` tRPC routers.
  - Login, Sign Up, Home Dashboard, Debates list, Create Debate form, Debate Detail argument input/view, My Debates, and User Profile pages.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure `DATABASE_URL` and `APP_SECRET`.
3. Apply database migrations:
   ```bash
   npm run db:migrate
   ```
4. Start development servers:
   ```bash
   npm run dev
   ```
