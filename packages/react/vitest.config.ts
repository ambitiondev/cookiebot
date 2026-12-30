import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vitest/config";

const alias = {
  "@ambitiondev/cookiebot-common": fileURLToPath(
    new URL("../common/src/index.ts", import.meta.url),
  ),
};

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: "unit",
          include: ["test/unit/**/*.test.{ts,tsx}"],
          environment: "jsdom",
        },
      },
      {
        test: {
          name: "e2e",
          include: ["test/e2e/*.test.ts"],
          globalSetup: "test/e2e/global-setup.ts",
          hookTimeout: 30_000,
          testTimeout: 15_000,
        },
      },
    ],
  },
});
