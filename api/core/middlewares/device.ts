import { createMiddleware } from "hono/factory";
import { getCookie, setCookie } from "hono/cookie";
import { randomUUID } from "node:crypto";

export const deviceMiddleware = createMiddleware(async (c, next) => {
  let deviceId = getCookie(c, "device_id");

  if (!deviceId) {
    deviceId = randomUUID();
    const host = c.req.header("host") || "";
    const isLocalhost = host.startsWith("localhost:") || host.startsWith("127.0.0.1:");
    
    setCookie(c, "device_id", deviceId, {
      httpOnly: true,
      path: "/",
      sameSite: "Lax",
      secure: !isLocalhost,
      maxAge: 60 * 60 * 24 * 400, // 400 days (Max limit)
    });
  }

  // Set it in the context for other routes to use
  c.set("deviceId", deviceId);
  await next();
});
