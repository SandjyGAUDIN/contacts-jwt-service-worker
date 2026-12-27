// Les noms en snake_case sont imposés par le format du manifeste
/* eslint-disable camelcase */
import type { ManifestOptions } from "vite-plugin-pwa";

export const manifest: Partial<ManifestOptions> = {
  background_color: "#ffffff",
  description: "Gestionnaire de contacts",
  display: "standalone",
  icons: [
    { sizes: "192x192", src: "/icons/pwa-192x192.png", type: "image/png" },
    { sizes: "512x512", src: "/icons/pwa-512x512.png", type: "image/png" },
    {
      purpose: "maskable",
      sizes: "512x512",
      src: "/icons/maskable-512x512.png",
      type: "image/png",
    },
  ],
  lang: "fr",
  name: "Gestionnaire de contacts",
  short_name: "Contacts",
  start_url: "/",
  theme_color: "#863bff",
};
