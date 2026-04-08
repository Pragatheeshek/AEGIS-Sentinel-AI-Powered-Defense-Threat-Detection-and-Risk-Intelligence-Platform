import fs from "node:fs";
import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";
import { mochaPlugins } from "@getmocha/vite-plugins";

const auxiliaryConfigPath = "/mocha/emails-service/wrangler.json";
const hasAuxiliaryWorker = fs.existsSync(auxiliaryConfigPath);

export default defineConfig({
  plugins: [
    ...mochaPlugins(process.env as Record<string, string | undefined>),
    react(),
    /*cloudflare(
      hasAuxiliaryWorker
        ? { auxiliaryWorkers: [{ configPath: auxiliaryConfigPath }] }
        : {}
    ),*/
  ],
  server: {
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 5000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
