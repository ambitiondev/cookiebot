import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@ambitiondev/cookiebot-common": fileURLToPath(
        new URL("../common/src/index.ts", import.meta.url),
      ),
    },
  },
  test: {
    environment: "jsdom",
  },
});
