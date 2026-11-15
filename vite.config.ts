/// <reference types="vitest" />
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  root: ".",
  base: "./",
  build: {
    outDir: "dist",
    sourcemap: true,
  },
  server: {
    port: 5173,
    watch: {
      // The VECTOR/ folder holds a large source-document library (PDFs and
      // extraction artefacts). Watching it is slow and can fail with EBUSY on
      // Windows when a file is locked, which silently kills the dev server.
      ignored: ["**/VECTOR/**", "**/node_modules/**", "**/dist/**"],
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
        globPatterns: ["**/*.{js,css,html,json,png,svg,ico}"],
        globIgnores: ["**/VECTOR/**", "**/node_modules/**", "**/dist/**"],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
});
