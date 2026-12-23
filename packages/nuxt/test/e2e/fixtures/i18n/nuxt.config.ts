import { fileURLToPath } from "node:url";

import CookiebotModule from "../../../../src/module";

export default defineNuxtConfig({
  alias: {
    "@ambitiondev/cookiebot-common": fileURLToPath(
      new URL("../../../../../common/src/index.ts", import.meta.url),
    ),
  },
  modules: ["@nuxtjs/i18n", CookiebotModule],
  cookiebot: {
    cookiebotId: "11111111-2222-3333-4444-555555555555",
  },
  i18n: {
    defaultLocale: "en",
    detectBrowserLanguage: false,
    locales: ["en", "nl"],
    strategy: "prefix_except_default",
  },
});
