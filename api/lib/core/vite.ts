import type { Hono } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";
import fs from "fs";
import path from "path";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type App = Hono<any>;

export function staticCacheControl(pathname: string) {
  if (pathname.startsWith("/assets/")) {
    return "public, max-age=31536000, immutable";
  }

  const ext = pathname.split(".").pop()?.toLowerCase();
  const staticExtensions = [
    "jpg", "jpeg", "png", "gif", "svg", "webp", "ico",
    "woff", "woff2", "ttf", "eot", "mp4", "webm",
  ];

  if (ext && staticExtensions.includes(ext)) {
    return "public, max-age=86400, stale-while-revalidate=86400";
  }

  return "no-cache";
}

export function serveStaticFiles(app: App) {
  const distPath = path.resolve(import.meta.dirname, "../dist/public");
  const indexPath = path.resolve(distPath, "index.html");
  const indexHtml = fs.readFileSync(indexPath, "utf-8");

  app.use("*", async (c, next) => {
    await next();
    if (c.res.status < 400) {
      c.header("Cache-Control", staticCacheControl(c.req.path));
    }
  });
  app.use("*", serveStatic({ root: distPath }));

  app.get("*", (c) => {
    const accept = c.req.header("accept") ?? "";
    if (!accept.includes("text/html") && !accept.includes("*/*") && accept !== "") {
      return c.json({ error: "Not Found" }, 404);
    }
    c.header("Cache-Control", staticCacheControl(c.req.path));
    return c.html(indexHtml);
  });
}
