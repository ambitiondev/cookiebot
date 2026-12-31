// App imports
import { defineNuxtPlugin } from "#app";

// Cookiebot common imports
import { watchPage } from "@ambitiondev/cookiebot-common";

// Module imports
import { autoConsentBanner } from "#cookiebot-options";

// utils
import { keepBannerFirst, useBannerScript } from "./banner-script";
import { getOptions } from "./options";
import { addPageCulture } from "./page-culture";
import { addScriptKeys } from "./script-keys";

/** Shows the consent banner, and keeps it up to date when the page changes */
export default defineNuxtPlugin(async (nuxtApp) => {
  addScriptKeys();
  addPageCulture();

  if (import.meta.server) keepBannerFirst();

  if (autoConsentBanner) {
    // Adds the script to the server HTML, so it loads as early as possible
    useBannerScript(() => getOptions(nuxtApp), "server");
  }

  watchPage();
});
