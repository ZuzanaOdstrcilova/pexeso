import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",   // funguje na localhostu i na github.io/pexeso/
  plugins: [
    react(),
    // Instalace na plochu a hraní bez internetu. Nová verze se převezme hned po stažení; stránku obnovuje src/update.ts.
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "script-defer",
      workbox: { skipWaiting: true, clientsClaim: true, globPatterns: ["**/*.{js,css,html,png,webp}"],
        // Nahrávky se neukládají všechny dopředu (26 MB), jen ty, které už se jednou načetly.
        runtimeCaching: [{ urlPattern: /\/audio\/.+\.m4a$/, handler: "CacheFirst", options: { cacheName: "audio", cacheableResponse: { statuses: [200] } } }] },
      manifest: {
        name: "Jazykové pexeso",
        short_name: "Pexeso",
        description: "Pexeso na učení slovíček",
        lang: "cs",
        id: "./",
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#faf6ea",
        theme_color: "#faf6ea",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
