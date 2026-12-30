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
import { runScriptsAfterNavigation } from "./router.js";
import { getViteOptions } from "./vite-options.js";

export function useCookiebot(settings?: Partial<ICookiebotOptions>) {
  const pluginOptions = inject<Partial<ICookiebotPluginOptions>>(
    "cookieBotOptions",
    {},
  );
  const viteOptions = getViteOptions();
  const _options = mergeOptions(viteOptions, pluginOptions, settings);

  // With the Vite plugin, app.use() isn't needed. So do its work here.
  const app = getCurrentInstance()?.appContext.app;
  if (viteOptions && app) runScriptsAfterNavigation(app);

  if (typeof _options.cookiebotId === "undefined") {
    warn(
      "No settings have been found. Did you forget to add the Vite plugin, or to instantiate the plugin in your app definition (app.use(...))?",
    );
  }

  async function consentBanner() {
    const existingScript = document.getElementById(BANNER_ID);

    if (existingScript) {
      // The Vite plugin has already added the banner, so there's nothing to do
      if (existingScript.hasAttribute(VITE_ATTRIBUTE)) return;

      return warn("Consent banner already initialized. Skipping...");
    }

    // Cookiebot can only block scripts that run after it
    document.head.prepend(
      createScript(
        CONSENT_BANNER_URL,
        { id: BANNER_ID, ...getBannerAttributes(_options) },
        // Runs before other scripts that are added later and keep their order
        false,
      ),
    );
  }

  async function cookieDeclaration(ref: MaybeRef<HTMLElement | null>) {
    const _ref = unref(ref);
    const { cookiebotId } = _options;

    if (!_ref) {
      return warn(
        "No HTML element or element ref is given to inject cookie declaration script. Skipping...",
      );
    }

    if (!cookiebotId) {
      return warn("No Cookiebot ID found. Please set a valid ID");
    }

    if (!addCookieDeclaration(_ref, { ..._options, cookiebotId })) {
      warn("Consent page already initialized. Skipping...");
    }
  }

  async function destroyConsentBanner() {
    clearCookiebot();

    document.getElementById(BANNER_ID)?.remove();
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
