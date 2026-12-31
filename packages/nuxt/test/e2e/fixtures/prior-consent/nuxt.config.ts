import { fileURLToPath } from "node:url";

import CookiebotModule from "../../../../src/module";

export default defineNuxtConfig({
  alias: {
    "@ambitiondev/cookiebot-common": fileURLToPath(
      new URL("../../../../../common/src/index.ts", import.meta.url),
    ),
  },
  modules: [CookiebotModule],
  cookiebot: {
    blockingMode: "auto",
  },
  app: {
    head: {
      script: [
        { src: "https://tracker.test/config.js" },
        { src: "https://tracker.test/config-async.js", async: true },
        { src: "https://tracker.test/config-body.js", tagPosition: "bodyClose" },
        { src: "https://tracker.test/config-first.js", tagPriority: -2000 },
        { innerHTML: "window.__track('config-inline')" },
        {
          src: "https://tracker.test/marked.js",
          type: "text/plain",
          "data-cookieconsent": "marketing",
        },
        {
          innerHTML: "window.__track('marked-inline')",
          type: "text/plain",
          "data-cookieconsent": "marketing",
        },
      ],
    },
  },
});
