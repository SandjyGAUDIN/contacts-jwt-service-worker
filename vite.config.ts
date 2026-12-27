import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { manifest } from "./src/sw/manifest.ts";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    // eslint-disable-next-line new-cap
    VitePWA({
      filename: "sw.ts",
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,svg,png,ico,woff2}"],
      },
      manifest,
      registerType: "autoUpdate",
      srcDir: "src/sw",
      strategies: "injectManifest",
    }),
  ],
  resolve: { tsconfigPaths: true },
});
