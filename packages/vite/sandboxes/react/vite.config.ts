import { cookiebot } from "@ambitiondev/vite-cookiebot";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => ({
  // Both sandboxes can run at the same time
  cacheDir: "../node_modules/.vite/react",
  plugins: [
    react(),
    cookiebot({
      cookiebotId: loadEnv(mode, process.cwd(), "").COOKIEBOT_ID,
      blockingMode: "auto",
      culture: "page",
    }),
  ],
}));
