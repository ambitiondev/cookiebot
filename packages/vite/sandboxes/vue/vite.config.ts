import { cookiebot } from "@ambitiondev/vite-cookiebot";
import vue from "@vitejs/plugin-vue";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => ({
  // Both sandboxes can run at the same time
  cacheDir: "../node_modules/.vite/vue",
  plugins: [
    vue(),
    cookiebot({
      cookiebotId: loadEnv(mode, process.cwd(), "").COOKIEBOT_ID,
      blockingMode: "auto",
      culture: "page",
    }),
  ],
}));
