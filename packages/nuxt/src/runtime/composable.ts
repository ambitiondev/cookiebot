// Nuxt imports
import {
  computed,
  createError,
  unref,
  useNuxtApp,
  type MaybeRef,
} from "#imports";
import { isRef, warn } from "vue";

// Cookiebot common imports
import {
  addCookieDeclaration,
  clearCookiebot,
  removeCookieDeclaration,
  renewCookiebot,
  runCookiebotScripts,
} from "@ambitiondev/cookiebot-common";

// utils
import { startNewBannerScript, useBannerScript } from "./banner-script";
import { getCookiebotId } from "./cookiebot-id";
import { getOptions, type CookiebotSettings } from "./options";

export function useCookiebot(settings?: CookiebotSettings) {
  const nuxtApp = useNuxtApp();
  const cookiebotId = getCookiebotId();

  const culture = computed<string | undefined>(
    () => getOptions(nuxtApp, settings).culture,
  );

  function getBannerScript() {
    return useBannerScript(
      () => getOptions(nuxtApp, settings),
      "manual",
      isRef(settings?.culture),
    );
  }

  async function cookieDeclaration(wrapper: MaybeRef<HTMLElement | null>) {
    const _element = unref(wrapper);

    if (!_element || !cookiebotId) {
      throw createError({
        statusCode: 400,
        message: `Cookie declaration requires the following missing properties: ${!_element ? "wrapper element" : ""}${!_element && !cookiebotId ? ", " : ""}${!cookiebotId ? "cookiebotId" : ""}`,
      });
    }

    const options = { ...getOptions(nuxtApp, settings), cookiebotId };

    if (!addCookieDeclaration(_element, options)) {
      warn("Cookie declaration already initialized. Skipping...");
    }
  }

  async function destroyCookieDeclaration(ref: MaybeRef<HTMLElement | null>) {
    const _element = unref(ref);

    if (!_element) {
      return warn("No HTML element or element ref is given. Aborting...");
    }

    removeCookieDeclaration(_element);
  }

  async function consentBanner() {
    await nuxtApp.runWithContext(() => getBannerScript().load());

    runCookiebotScripts();
  }

  async function destroyConsentBanner() {
    clearCookiebot();

    nuxtApp.runWithContext(() => {
      getBannerScript().remove();
      startNewBannerScript();
    });
  }

  async function resetConsentBanner() {
    await destroyConsentBanner();
    await consentBanner();
  }

  function renew() {
    if (!renewCookiebot()) {
      warn("Not able to renew consent. Cookiebot instance is not defined.");
    }
  }

  return {
    culture,
    consentBanner,
    destroyConsentBanner,
    resetConsentBanner,
    cookieDeclaration,
    destroyCookieDeclaration,
    renew,
  };
}
