import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import type { Connect, Plugin } from "vite";

const BASE = "/keuka/";

function serveBaseWithoutSlash(): Plugin {
  const rewrite: Connect.NextHandleFunction = (req, res, next) => {
    const [path, query] = (req.url ?? "").split("?");
    const suffix = query ? `?${query}` : "";
    if (path === "/") {
      res.writeHead(302, { Location: BASE.slice(0, -1) + suffix });
      res.end();
      return;
    }
    if (path === BASE.slice(0, -1)) req.url = BASE + suffix;
    next();
  };
  return {
    name: "serve-base-without-slash",
    configureServer: (server) => void server.middlewares.use(rewrite),
    configurePreviewServer: (server) => void server.middlewares.use(rewrite),
  };
}

export default defineConfig({
  base: BASE,
  build: { outDir: "dist/keuka" },
  plugins: [
    serveBaseWithoutSlash(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: 'Keuka',
        short_name: 'Keuka',
        description:
          'Local-first cocoa trading operations and financial management',
        theme_color: '#1f2a1f',
        background_color: '#f7f5f0',
        display: 'standalone',
        start_url: '/keuka/',
        scope: '/keuka/',

        icons: [
          {
            src: "pwa-64x64.png",
            sizes: "64x64",
            type: "image/png",
          },
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        navigateFallback: '/keuka/index.html',
        globPatterns: ['**/*.{js,css,html,svg,png,ico,jpg}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
});
