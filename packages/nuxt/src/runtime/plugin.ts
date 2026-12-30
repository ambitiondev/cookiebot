// App imports
import { defineNuxtPlugin } from "#app";

// Cookiebot common imports
import { runCookiebotScripts } from "@ambitiondev/cookiebot-common";

// Module imports
import { autoConsentBanner } from "#cookiebot-options";

// utils
import { useBannerScript } from "./banner-script";
import { getOptions } from "./options";
import { addScriptKeys } from "./script-keys";

export default defineNuxtPlugin(async (nuxtApp) => {
  addScriptKeys();

  if (autoConsentBanner) {
    // Adds the script to the server HTML, so it loads as early as possible
    useBannerScript(() => getOptions(nuxtApp), "server");
  }

  nuxtApp.hook("page:finish", () => {
    // Wait until Nuxt has added the scripts of the new page
    setTimeout(runCookiebotScripts);
  });
});
