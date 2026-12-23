// App imports
import { defineNuxtPlugin } from "#app";

// Module imports
import {
  autoConsentBanner,
  blockingMode,
  consentmode,
  culture as cultureFromOptions,
  level,
  type,
} from "#cookiebot-options";

// utils
import { useBannerScript } from "./banner-script";

export default defineNuxtPlugin(async (nuxtApp) => {
  const { $i18n } = nuxtApp;

  if (autoConsentBanner) {
    useBannerScript(
      {
        type,
        level,
        // @ts-expect-error - cannot determine if i18n is installed
        culture: cultureFromOptions || $i18n?.locale?.value,
        blockingMode,
        consentmode,
      },
      // Adds the script to the server HTML, so it loads as early as possible
      "server",
    );
  }

  nuxtApp.hook("page:finish", () => {
    if (
      typeof window?.Cookiebot?.runScripts === "function" &&
      window?.Cookiebot?.consented === true
    ) {
      window?.Cookiebot?.runScripts();
    }
  });
});
