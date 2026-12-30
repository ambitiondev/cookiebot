// Installs the packed Nuxt and Vue packages in new apps, outside this workspace,
// and checks that the apps build and contain the consent banner. This catches
// files or dependencies that are missing from the published packages, which the
// other tests can't see because they use the source code.
//
// Build the packages first, then run: pnpm verify:package
import { execFileSync, spawn } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(import.meta.dirname, "../..");
const dir = mkdtempSync(join(tmpdir(), "verify-cookiebot-"));
const packs = join(dir, "packs");
const nuxtApp = join(dir, "nuxt-app");
const vueApp = join(dir, "vue-app");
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

function install(app, dependencies) {
  writeFileSync(
    join(app, "package.json"),
    JSON.stringify({
      private: true,
      type: "module",
      dependencies,
      // Only used when the package lists it as a dependency
      overrides: { "@ambitiondev/cookiebot-common": common },
    }),
  );
  run("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund"], app);
}

function checkBanner(html) {
  const banner = html.match(/<script[^>]*cookiebot\.com\/uc\.js[^>]*>/)?.[0];

  if (!banner?.includes(`data-cbid="${cookiebotId}"`)) {
    throw new Error(`Banner script missing or without ID: ${banner}`);
  }
}

function createNuxtApp() {
  mkdirSync(join(nuxtApp, "app/pages"), { recursive: true });
  writeFileSync(
    join(nuxtApp, "nuxt.config.ts"),
    `export default defineNuxtConfig({
  compatibilityDate: "2026-07-20",
  modules: ["@ambitiondev/nuxt-cookiebot"],
  cookiebot: { useRuntimeConfig: true },
  runtimeConfig: { public: { cookiebotId: "" } },
});
`,
  );
  writeFileSync(
    join(nuxtApp, "app/pages/index.vue"),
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

function createVueApp() {
  mkdirSync(join(vueApp, "src"), { recursive: true });
  writeFileSync(
    join(vueApp, "vite.config.ts"),
    `import { cookiebot } from "@ambitiondev/vue-cookiebot/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [cookiebot({ cookiebotId: "${cookiebotId}" })],
});
`,
  );
  writeFileSync(
    join(vueApp, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        lib: ["ES2022", "DOM"],
        module: "esnext",
        moduleResolution: "bundler",
        noEmit: true,
        skipLibCheck: true,
        strict: true,
        target: "ES2022",
      },
      include: ["src", "vite.config.ts"],
    }),
  );
  writeFileSync(
    join(vueApp, "index.html"),
    `<!doctype html>
<html>
  <head></head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`,
  );
  writeFileSync(
    join(vueApp, "src/main.ts"),
    `import {
  useCookiebot,
  type ICookiebotOptions,
} from "@ambitiondev/vue-cookiebot";
import { createApp, h, onMounted, ref } from "vue";

const options: Partial<ICookiebotOptions> = { culture: "nl" };

createApp({
  setup() {
    const declaration = ref<HTMLElement | null>(null);
    const { cookieDeclaration } = useCookiebot(options);

    onMounted(() => cookieDeclaration(declaration));

    return () => h("div", { ref: declaration });
  },
}).mount("#app");
`,
  );
}

function checkVueBuild() {
  const assets = join(vueApp, "dist/assets");
  const code = readdirSync(assets)
    .filter((file) => file.endsWith(".js"))
    .map((file) => readFileSync(join(assets, file), "utf8"))
    .join("\n");

  checkBanner(readFileSync(join(vueApp, "dist/index.html"), "utf8"));

  if (!code.includes("/cd.js")) {
    throw new Error("The cookie declaration is missing from the build");
  }
}

async function checkNuxtServer() {
  const port = await getFreePort();
  const server = spawn("node", [".output/server/index.mjs"], {
    cwd: nuxtApp,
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
      response = await fetch(`http://127.0.0.1:${port}/`).catch(
        () => undefined,
      );
    }

    if (!response) throw new Error("The server didn't start in time");
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }

    const html = await response.text();

    if (!html.includes("Verify package")) {
      throw new Error("The page wasn't rendered");
    }
    checkBanner(html);
  } finally {
    server.kill();
  }
}

let common;

try {
  common = pack("common");

  createVueApp();
  install(vueApp, {
    "@ambitiondev/vue-cookiebot": pack("vue"),
    typescript: "^5",
    vite: "^8",
    vue: "^3",
  });
  run("npx", ["tsc"], vueApp);
  run("npx", ["vite", "build"], vueApp);
  checkVueBuild();
  console.log("The packed package works in a new Vue app");

  createNuxtApp();
  install(nuxtApp, {
    "@ambitiondev/nuxt-cookiebot": pack("nuxt"),
    nuxt: "^4",
  });
  run("npx", ["nuxi", "build"], nuxtApp, { NUXT_TELEMETRY_DISABLED: "1" });
  await checkNuxtServer();
  console.log("The packed package works in a new Nuxt app");
} finally {
  rmSync(dir, { force: true, recursive: true });
}
