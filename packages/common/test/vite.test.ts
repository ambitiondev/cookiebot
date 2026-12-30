// @vitest-environment node

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  build,
  createServer,
  loadEnv,
  type InlineConfig,
  type Plugin,
} from "vite";
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from "vitest";

import { createVitePlugin, type ICookiebotPluginOptions } from "../src";

const cookiebot = (options: ICookiebotPluginOptions) =>
  createVitePlugin("test-package", options);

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

// Adds an inline module in the dev server, like the plugin for React does
const refreshPlugin: Plugin = {
  name: "refresh",
  apply: "serve",
  transformIndexHtml: () => [
    {
      tag: "script",
      attrs: { type: "module" },
      children: 'import "/@refresh"',
      injectTo: "head-prepend",
    },
  ],
};

const getConfig = (config: InlineConfig = {}): InlineConfig => ({
  configFile: false,
  logLevel: "silent",
  root: fileURLToPath(new URL("./fixtures/vite-app", import.meta.url)),
  plugins: [cookiebot(options), otherPlugin, refreshPlugin],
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
});

describe("Cookiebot ID from the environment", () => {
  // Not the usual names, because those can be set where the tests run
  let dir: string;

  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), "cookiebot-"));
    await writeFile(
      join(dir, ".env"),
      "VITE_TEST_ID=vite-id\nTEST_ID=default-id\n",
    );
    await writeFile(join(dir, ".env.staging"), "TEST_ID=staging-id\n");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  afterAll(() => rm(dir, { recursive: true }));

  const getHtml = (cookiebotId: string) =>
    getBuildHtml({ plugins: [cookiebot({ cookiebotId })] });

  test("uses a variable with the VITE_ prefix", async () => {
    const env = loadEnv("production", dir);

    expect(await getHtml(env.VITE_TEST_ID)).toContain(
      'data-cbid="vite-id"',
    );
  });

  test("uses a variable without the prefix, also per environment", async () => {
    const production = loadEnv("production", dir, "");
    const staging = loadEnv("staging", dir, "");

    expect(await getHtml(production.TEST_ID)).toContain(
      'data-cbid="default-id"',
    );
    expect(await getHtml(staging.TEST_ID)).toContain(
      'data-cbid="staging-id"',
    );
  });

  test("prefers a variable from the host over the .env file", async () => {
    vi.stubEnv("TEST_ID", "host-id");

    const env = loadEnv("production", dir, "");

    expect(await getHtml(env.TEST_ID)).toContain('data-cbid="host-id"');
  });
});
