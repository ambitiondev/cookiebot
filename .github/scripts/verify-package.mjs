// Installs the packed Nuxt package in a new app, outside this workspace, and
// checks that the app builds and serves the consent banner. This catches files
// or dependencies that are missing from the published package, which the other
// tests can't see because they use the source code.
//
// Build the packages first, then run: pnpm verify:package
import { execFileSync, spawn } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(import.meta.dirname, "../..");
const dir = mkdtempSync(join(tmpdir(), "nuxt-cookiebot-"));
const packs = join(dir, "packs");
const app = join(dir, "app");
const cookiebotId = "11111111-2222-3333-4444-555555555555";

const run = (command, args, cwd, env = {}) =>
  execFileSync(command, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: "inherit",
  });

function pack(name) {
  const destination = join(packs, name);

  mkdirSync(destination, { recursive: true });
  run(
    "pnpm",
    ["pack", "--pack-destination", destination],
    join(root, "packages", name),
  );

  return `file:${join(destination, readdirSync(destination)[0])}`;
}

function getFreePort() {
  return new Promise((done, fail) => {
    const server = createServer();

    server.once("error", fail);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => done(port));
    });
  });
}

function createApp() {
  mkdirSync(join(app, "app/pages"), { recursive: true });
  writeFileSync(
    join(app, "package.json"),
    JSON.stringify({
      private: true,
      type: "module",
      dependencies: { "@ambitiondev/nuxt-cookiebot": pack("nuxt"), nuxt: "^4" },
      // Only used when the Nuxt package lists it as a dependency
      overrides: { "@ambitiondev/cookiebot-common": pack("common") },
    }),
  );
  writeFileSync(
    join(app, "nuxt.config.ts"),
    `export default defineNuxtConfig({
  compatibilityDate: "2026-07-20",
  modules: ["@ambitiondev/nuxt-cookiebot"],
  cookiebot: { useRuntimeConfig: true },
  runtimeConfig: { public: { cookiebotId: "" } },
});
`,
  );
  writeFileSync(
    join(app, "app/pages/index.vue"),
    `<script setup lang="ts">
const declaration = useTemplateRef<HTMLElement>("declaration");
const { cookieDeclaration } = useCookiebot();

onMounted(() => cookieDeclaration(declaration));
</script>

<template>
  <div ref="declaration">Verify package</div>
</template>
`,
  );
}

async function checkServer() {
  const port = await getFreePort();
  const server = spawn("node", [".output/server/index.mjs"], {
    cwd: app,
    env: {
      ...process.env,
      HOST: "127.0.0.1",
      NUXT_PUBLIC_COOKIEBOT_ID: cookiebotId,
      PORT: String(port),
    },
    stdio: "inherit",
  });

  try {
    let response;

    for (let attempt = 0; !response && attempt < 60; attempt++) {
      if (server.exitCode !== null) throw new Error("The server stopped");
      await sleep(250);
      response = await fetch(`http://127.0.0.1:${port}/`).catch(() => undefined);
    }

    if (!response) throw new Error("The server didn't start in time");
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }

    const html = await response.text();
    const banner = html.match(/<script[^>]*cookiebot\.com\/uc\.js[^>]*>/)?.[0];

    if (!html.includes("Verify package")) {
      throw new Error("The page wasn't rendered");
    }
    if (!banner?.includes(`data-cbid="${cookiebotId}"`)) {
      throw new Error(`Banner script missing or without ID: ${banner}`);
    }
  } finally {
    server.kill();
  }
}

try {
  createApp();
  run(
    "npm",
    ["install", "--ignore-scripts", "--no-audit", "--no-fund"],
    app,
  );
  run("npx", ["nuxi", "build"], app, { NUXT_TELEMETRY_DISABLED: "1" });
  await checkServer();
  console.log("The packed package works in a new Nuxt app");
} finally {
  rmSync(dir, { force: true, recursive: true });
}
