// Vendor
import {
  addCookieDeclaration,
  CONSENT_BANNER_URL,
  clearCookiebot,
  createScript,
  getBannerAttributes,
  mergeOptions,
  removeCookieDeclaration,
  renewCookiebot,
  type ICookiebotPluginOptions,
  type ICookiebotOptions,
} from "@ambitiondev/cookiebot-common";
import { getCurrentInstance, inject, unref, warn, type MaybeRef } from "vue";

// Local
import { BANNER_ID, VITE_ATTRIBUTE } from "./attributes.js";
import { followCulture, stopFollowingCulture } from "./culture.js";
import { runScriptsAfterNavigation } from "./router.js";
import { getViteOptions } from "./vite-options.js";

export interface CookiebotSettings
  extends Omit<Partial<ICookiebotOptions>, "culture"> {
  /**
   * Sets the language for the Cookiebot implementation. The consent banner
   * follows it when you pass a ref, like the `locale` of vue-i18n.
   */
  culture?: MaybeRef<string | undefined>;
}

export function useCookiebot(settings?: CookiebotSettings) {
  const pluginOptions = inject<Partial<ICookiebotPluginOptions>>(
    "cookieBotOptions",
    {},
  );
  const viteOptions = getViteOptions();

  function getOptions() {
    return mergeOptions(viteOptions, pluginOptions, {
      ...settings,
      culture: unref(settings?.culture),
    });
  }

  // With the Vite plugin, app.use() isn't needed. So do its work here.
  const app = getCurrentInstance()?.appContext.app;
  if (viteOptions && app) runScriptsAfterNavigation(app);

  if (typeof getOptions().cookiebotId === "undefined") {
    warn(
      "No settings have been found. Did you forget to add the Vite plugin, or to instantiate the plugin in your app definition (app.use(...))?",
    );
  }

  async function consentBanner() {
    const existingScript = document.getElementById(BANNER_ID);

    if (existingScript) {
      // The Vite plugin has already added the banner, so only its language can change
      if (existingScript.hasAttribute(VITE_ATTRIBUTE)) {
        return followCulture(existingScript, settings?.culture);
      }

      return warn("Consent banner already initialized. Skipping...");
    }

    const script = createScript(
      CONSENT_BANNER_URL,
      { id: BANNER_ID, ...getBannerAttributes(getOptions()) },
      // Runs before other scripts that are added later and keep their order
      false,
    );

    // Cookiebot can only block scripts that run after it
    document.head.prepend(script);

    return followCulture(script, settings?.culture);
  }

  async function cookieDeclaration(ref: MaybeRef<HTMLElement | null>) {
    const _ref = unref(ref);
    const options = getOptions();
    const { cookiebotId } = options;

    if (!_ref) {
      return warn(
        "No HTML element or element ref is given to inject cookie declaration script. Skipping...",
      );
    }

    if (!cookiebotId) {
      return warn("No Cookiebot ID found. Please set a valid ID");
    }

    if (!addCookieDeclaration(_ref, { ...options, cookiebotId })) {
      warn("Consent page already initialized. Skipping...");
    }
  }

  async function destroyConsentBanner() {
    clearCookiebot();

    const script = document.getElementById(BANNER_ID);

    if (!script) return;

    stopFollowingCulture(script);
    script.remove();
  }

  async function destroyCookieDeclaration(ref: MaybeRef<HTMLElement | null>) {
    const _ref = unref(ref);

    if (!_ref) {
      return warn("No HTML element or element ref is given. Aborting...");
    }

    removeCookieDeclaration(_ref);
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
    consentBanner,
    cookieDeclaration,
    destroyConsentBanner,
    destroyCookieDeclaration,
    renew,
    resetConsentBanner,
  };
}
