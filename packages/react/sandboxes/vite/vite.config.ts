import "../shared/env.mjs";

import { cookiebot } from "@ambitiondev/react-cookiebot/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    cookiebot({
      cookiebotId: process.env.COOKIEBOT_ID ?? "",
      blockingMode: "auto",
      culture: "en",
    }),
  ],
});
