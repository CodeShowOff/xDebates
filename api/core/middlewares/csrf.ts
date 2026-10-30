import { createMiddleware } from "hono/factory";
import { getCookie, setCookie } from "hono/cookie";
import { randomUUID } from "node:crypto";

export const csrfMiddleware = createMiddleware(async (c, next) => {
  let csrfToken = getCookie(c, "csrf_token");

  // Ensure a CSRF token exists for the session
  if (!csrfToken) {
    csrfToken = randomUUID();
    const host = c.req.header("host") || "";
    const isLocalhost = host.startsWith("localhost:") || host.startsWith("127.0.0.1:");
    
    // CSRF token needs to be read by the frontend to send it in the header
    setCookie(c, "csrf_token", csrfToken, {
      httpOnly: false,
      path: "/",
      sameSite: "Lax",
      secure: !isLocalhost,
    });
  }

  // Verify the CSRF token on mutations
  const method = c.req.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
    const headerToken = c.req.header("X-CSRF-Token");
    if (!headerToken || headerToken !== csrfToken) {
      return c.json({ error: "Invalid or missing CSRF token" }, 403);
    }
  }

  await next();
});
