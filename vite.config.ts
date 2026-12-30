/// <reference types="vitest" />
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  define: { __BUILD_STAMP__: JSON.stringify(new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC") },
  root: ".",
  base: "./",
  build: {
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      input: {
        main: "index.html",
        earlyAccess: "early-access.html",
      },
    },
  },
  server: {
    port: 5173,
    watch: {
      // VECTOR/ and vector-material/ hold large source binaries (PDFs, zips)
      // and extraction artefacts. Watching them is slow and fails with EBUSY
      // on Windows when a file is locked, which silently kills the dev server.
      // Nothing in those folders is part of the application.
      ignored: [
        "**/VECTOR/**",
        "**/vector-material/**",
        "**/node_modules/**",
        "**/dist/**",
        "**/*.zip",
        "**/*.pdf",
      ],
    },
  },
  test: {
    environment: "jsdom",
    globals: false,
    include: ["tests/**/*.test.ts"],
  },
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "Vector Learning",
        short_name: "Vector",
        description: "Offline-first technical engineering learning platform for practical fault-finding and competency development.",
        theme_color: "#f4f2ec",
        background_color: "#f4f2ec",
        display: "standalone",
        start_url: "./",
        scope: "./",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "favicon.svg", sizes: "any", type: "image/svg+xml" },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ["**/*.{js,css,html,json,png,svg,ico}"],
        globIgnores: ["**/VECTOR/**", "**/node_modules/**", "**/dist/**"],
        // 30 job packs (5 courses) ship in the main bundle for offline use;
        // precache limit must cover it or offline install silently breaks.
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        // The early-access page is a separate, standalone experience and must
        // never be intercepted by the app's navigation fallback.
        navigateFallbackDenylist: [/^\/(early-access|ea)/],
      },
    }),
  ],
});
