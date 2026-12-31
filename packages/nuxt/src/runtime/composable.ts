// Nuxt imports
import {
  computed,
  createError,
  unref,
  useNuxtApp,
  type MaybeRef,
} from "#imports";
import { isRef, warn, type ComputedRef } from "vue";

// Cookiebot common imports
import {
  addCookieDeclaration,
  clearCookiebot,
  createCookiebot,
  PAGE_CULTURE,
  runCookiebotScripts,
  type ICookiebotMethods,
} from "@ambitiondev/cookiebot-common";

// utils
import { startNewBannerScript, useBannerScript } from "./banner-script";
import { getCookiebotId } from "./cookiebot-id";
import { getOptions, type CookiebotSettings } from "./options";

/** What `useCookiebot()` returns, which has the current culture as well */
export interface CookiebotComposable extends ICookiebotMethods<
  MaybeRef<HTMLElement | null>
> {
  /**
   * The culture that Cookiebot uses: yours, or else the locale of `@nuxtjs/i18n`.
   * Empty when Cookiebot uses the language of the browser.
   */
  culture: ComputedRef<string | undefined>;
}

/**
 * Composable to show and change the consent banner and the cookie declaration.
 * Nuxt imports it for you. It uses the options of `cookiebot` in your Nuxt config.
 *
 * @param settings - Options for this component only
 * @returns Methods for the banner and the declaration, and the current culture
 * @see https://vue-nuxt-cookiebot.netlify.app/api/composable
 *
 * @example
 * ```ts
 * const declaration = useTemplateRef("declaration");
 * const { cookieDeclaration, renew } = useCookiebot();
 *
 * onMounted(() => cookieDeclaration(declaration));
 * ```
 */
export function useCookiebot(
  settings?: CookiebotSettings,
): CookiebotComposable {
  const nuxtApp = useNuxtApp();
  const cookiebotId = getCookiebotId();
  const { removeDeclaration, renew } = createCookiebot({
    getOptions: () => getOptions(nuxtApp, settings),
    warn,
  });

  const culture = computed<string | undefined>(
    () => getOptions(nuxtApp, settings).culture,
  );

  /** Get the script of the banner, with the options of this component */
  function getBannerScript() {
    return useBannerScript(
      () => getOptions(nuxtApp, settings),
      "manual",
      isRef(settings?.culture) || settings?.culture === PAGE_CULTURE,
    );
  }

  const composable: CookiebotComposable = {
    culture,
    async consentBanner() {
      await nuxtApp.runWithContext(() => getBannerScript().load());

      runCookiebotScripts();
    },
    async cookieDeclaration(target) {
      const element = unref(target);

      if (!element || !cookiebotId) {
        throw createError({
          statusCode: 400,
          message: `Cookie declaration requires the following missing properties: ${!element ? "wrapper element" : ""}${!element && !cookiebotId ? ", " : ""}${!cookiebotId ? "cookiebotId" : ""}`,
        });
      }

      const options = { ...getOptions(nuxtApp, settings), cookiebotId };

      if (!addCookieDeclaration(element, options)) {
        warn("Cookie declaration already initialized. Skipping...");
      }
    },
    async destroyConsentBanner() {
      clearCookiebot();

      nuxtApp.runWithContext(() => {
        getBannerScript().remove();
        startNewBannerScript();
      });
    },
    async destroyCookieDeclaration(target) {
      removeDeclaration(unref(target));
    },
    renew,
    async resetConsentBanner() {
      await composable.destroyConsentBanner();
      await composable.consentBanner();
    },
  };

  return composable;
}
