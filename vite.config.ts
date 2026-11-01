import devServer from "@hono/vite-dev-server";
import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const __dirname = import.meta.dirname;
const apiProxyTarget = process.env.VITE_API_PROXY_TARGET?.trim();
const usePolling = process.env.CHOKIDAR_USEPOLLING === "true";
const pollingInterval = Number(process.env.CHOKIDAR_INTERVAL ?? 1_500);

export default defineConfig({
  plugins: [
    ...(apiProxyTarget
      ? []
      : [
          devServer({
            entry: "api/core/boot.ts",
            exclude: [/^\/(?!api\/|sitemap\.xml).*$/],
          }),
        ]),
    react(),
    VitePWA({
      registerType: "prompt",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "xDebates",
        short_name: "xDebates",
        description: "xDebates Structured Debate Platform",
        theme_color: "#020817",
        background_color: "#020817",
        start_url: "/",
        icons: [
          {
            src: "favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp}"],
        maximumFileSizeToCacheInBytes: 5000000,
        navigateFallbackDenylist: [
          /^\/api\//,
          /^\/robots\.txt$/,
          /^\/sitemap\.xml$/,
          /^\/healthz/,
        ],
      },
    }),
  ],
  server: {
    port: 3000,
    host: true,
    watch: {
      usePolling,
      interval: Number.isFinite(pollingInterval) ? pollingInterval : 1_500,
      ignored: ["**/.git/**", "**/node_modules/**", "**/dist/**", "**/coverage/**"],
    },
    ...(apiProxyTarget
      ? {
          proxy: {
            "/api": { target: apiProxyTarget, changeOrigin: true },
            "/healthz": { target: apiProxyTarget, changeOrigin: true },
          },
        }
      : {}),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@contracts": path.resolve(__dirname, "./contracts"),
      "@db": path.resolve(__dirname, "./db"),
      db: path.resolve(__dirname, "./db"),
    },
  },
  envDir: path.resolve(__dirname),
  build: {
    outDir: path.resolve(__dirname, "dist/public"),
    emptyOutDir: true,
  },
});
