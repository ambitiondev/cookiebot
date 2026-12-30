// Nuxt imports
import {
  computed,
  createError,
  ref,
  unref,
  useNuxtApp,
  type MaybeRef,
} from "#imports";
import { warn } from "vue";

// Cookiebot common imports
import {
  COOKIE_DECLARATION_URL,
  clearCookiebot,
  createScriptWithOptions,
  getOptionAttributes,
  removeScript,
  renewCookiebot,
  runCookiebotScripts,
  toScriptAttributes,
  type ICookiebotOptions,
} from "@ambitiondev/cookiebot-common";

// utils
import { startNewBannerScript, useBannerScript } from "./banner-script";
import { getCookiebotId } from "./cookiebot-id";
import { getOptions } from "./options";

export function useCookiebot(settings?: Partial<ICookiebotOptions>) {
  const nuxtApp = useNuxtApp();
  const cookiebotId = getCookiebotId();

  const isCookieDeclarationProcessing = ref<boolean>(false);

  const culture = computed<string | undefined>(
    () => getOptions(nuxtApp, settings).culture,
  );

  function getBannerScript() {
    return useBannerScript(getOptions(nuxtApp, settings), "manual");
  }

  async function cookieDeclaration(wrapper: MaybeRef<HTMLElement | null>) {
    const _element = unref(wrapper);

    if (isCookieDeclarationProcessing.value) {
      return warn("Cookie declaration is already in progress.");
    }

    isCookieDeclarationProcessing.value = true;

    if (!_element || !cookiebotId) {
      isCookieDeclarationProcessing.value = false;

      throw createError({
        statusCode: 400,
        message: `Cookie declaration requires the following missing properties: ${!_element ? "wrapper element" : ""}${!_element && !cookiebotId ? ", " : ""}${!cookiebotId ? "cookiebotId" : ""}`,
      });
    }

    const script = await createScriptWithOptions(
      toScriptAttributes(getOptionAttributes(getOptions(nuxtApp, settings))),
      COOKIE_DECLARATION_URL(cookiebotId),
      true,
    );

    await _element.appendChild(script);

    isCookieDeclarationProcessing.value = false;
  }

  async function destroyCookieDeclaration(ref: MaybeRef<HTMLElement | null>) {
    const _element = unref(ref);

    if (!_element) {
      return warn("No HTML element or element ref is given. Aborting...");
    }

    const scriptEl = document.getElementById("CookieDeclaration");

    if (scriptEl) {
      await removeScript(_element, "CookieDeclaration");
    }

    _element.innerHTML = "";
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
