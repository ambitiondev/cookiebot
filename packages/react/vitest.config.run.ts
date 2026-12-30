import { defineConfig, mergeConfig } from "vitest/config";
import vitestConfig from "./vitest.config";

export default mergeConfig(
  vitestConfig,
  defineConfig({
    test: {
      coverage: {
        include: ["src/**/*.{ts,tsx}"],
        exclude: [
          "**/node_modules/**",
          "src/index.ts",
          // Runs as text in the HTML, so only the browser tests can cover it
          "src/share-page.ts",
        ],
        enabled: true,
        reporter: ["text", "json-summary", "json"],
        thresholds: {
          statements: 85,
          branches: 85,
          functions: 85,
          lines: 85,
        },
      },
      silent: true,
    },
  }),
);
