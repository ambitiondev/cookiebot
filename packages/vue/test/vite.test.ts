// @vitest-environment node

import { fileURLToPath } from "node:url";

import { build, createServer, type InlineConfig, type Plugin } from "vite";
import { describe, expect, test, vi } from "vitest";

import { cookiebot } from "../src/vite";

const options = {
  cookiebotId: "test-id",
  blockingMode: "auto",
  consentmode: false,
} as const;

// Adds a script to the top of the page, like analytics plugins do
const otherPlugin: Plugin = {
  name: "other",
  transformIndexHtml: () => [
    {
      tag: "script",
      attrs: { src: "https://tracker.test/plugin.js" },
      injectTo: "head-prepend",
    },
  ],
};

const getConfig = (config: InlineConfig = {}): InlineConfig => ({
  configFile: false,
  logLevel: "silent",
  root: fileURLToPath(new URL("./fixtures/vite-app", import.meta.url)),
  plugins: [cookiebot(options), otherPlugin],
  ...config,
});

async function getBuildHtml(config?: InlineConfig) {
  const result = await build(getConfig({ build: { write: false }, ...config }));
  const [{ output }] = [result].flat() as { output: { source?: unknown }[] }[];
  const html = output.find(
    (file) => "fileName" in file && file.fileName === "index.html",
  );

  return String(html?.source);
}

async function getDevHtml() {
  const server = await createServer(
    getConfig({ server: { middlewareMode: true, ws: false }, appType: "custom" }),
  );

  try {
    const { readFile } = await import("node:fs/promises");
    const html = await readFile(`${server.config.root}/index.html`, "utf8");

    return await server.transformIndexHtml("/index.html", html);
  } finally {
    await server.close();
  }
}

const getScripts = (html: string) => html.match(/<script[^>]*>/g) ?? [];

describe("Vite plugin", () => {
  test.each([
    ["build", getBuildHtml],
    ["build with a CDN", () => getBuildHtml({ base: "https://cdn.test/" })],
    ["dev server", getDevHtml],
  ])("adds Cookiebot as the first script in the %s", async (_, getHtml) => {
    const [first, ...others] = getScripts(await getHtml());

    expect(first).toContain('src="https://consent.cookiebot.com/uc.js"');
    expect(first).toContain('id="AppCookiebotConsentBanner"');
    expect(first).toContain('data-cbid="test-id"');
    expect(first).toContain('data-blockingmode="auto"');
    expect(first).toContain('data-autoblock-injected-scripts="true"');
    expect(first).toContain('data-consentmode="disabled"');
    expect(first).not.toMatch(/async|defer/);

    // Only the scripts of the app itself may run without consent
    const trackers = others.filter((tag) => tag.includes("tracker.test"));
    const appScripts = others.filter((tag) => !tag.includes("tracker.test"));

    expect(trackers).toHaveLength(3);
    expect(trackers.join()).not.toContain("data-cookieconsent");
    expect(appScripts.length).toBeGreaterThan(0);
    for (const tag of appScripts) {
      expect(tag).toContain('data-cookieconsent="ignore"');
    }
  });

  test("warns when the Cookiebot ID is missing", () => {
    const warn = vi.fn();

    cookiebot({ cookiebotId: "" }).configResolved({ logger: { warn } });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("No Cookiebot ID found"),
    );
  });
});
