// Vendor
import {
  CONSENT_BANNER_URL,
  COOKIE_DECLARATION_URL,
  createScriptWithOptions,
  removeScript,
  type ICookiebotPluginOptions,
  type ICookiebotOptions,
} from "@ambitiondev/cookiebot-common";
import {
  getCurrentInstance,
  inject,
  ref,
  unref,
  warn,
  type MaybeRef,
} from "vue";

// Local
import {
  BANNER_ID,
  getBannerAttributes,
  getOptionAttributes,
  toScriptAttributes,
  VITE_ATTRIBUTE,
} from "./attributes.js";
import { runScriptsAfterNavigation } from "./router.js";
import { getViteOptions } from "./vite-options.js";

const CD_NAME = "AppCookiebotCookieDeclaration";

export function useCookiebot(settings?: Partial<ICookiebotOptions>) {
  const pluginOptions = inject<Partial<ICookiebotPluginOptions>>(
    "cookieBotOptions",
    {},
  );
  const viteOptions = getViteOptions();
  const _options: Partial<ICookiebotPluginOptions> = {
    ...viteOptions,
    ...pluginOptions,
    ...settings,
  };

  // With the Vite plugin, app.use() isn't needed. So do its work here.
  const app = getCurrentInstance()?.appContext.app;
  if (viteOptions && app) runScriptsAfterNavigation(app);

  if (typeof _options.cookiebotId === "undefined") {
    warn(
      "No settings have been found. Did you forget to add the Vite plugin, or to instantiate the plugin in your app definition (app.use(...))?",
    );
  }

  // Refs
  const processingCB = ref<boolean>(false);
  const processingCD = ref<boolean>(false);

  async function consentBanner() {
    if (processingCB.value) {
      return warn("Processing request. Aborting...");
    }

    processingCB.value = true;

    const existingScript = document.getElementById(BANNER_ID);

    if (existingScript) {
      processingCB.value = false;

      // The Vite plugin has already added the banner, so there's nothing to do
      if (existingScript.hasAttribute(VITE_ATTRIBUTE)) return;

      return warn("Consent banner already initialized. Skipping...");
    }

    const script = await createScriptWithOptions(
      toScriptAttributes(getBannerAttributes(_options)),
      CONSENT_BANNER_URL,
      // Runs before other scripts that are added later and keep their order
      false,
    );

    // Cookiebot can only block scripts that run after it
    document.head.prepend(script);

    processingCB.value = false;
  }

  async function cookieDeclaration(ref: MaybeRef<HTMLElement | null>) {
    const _ref = unref(ref);

    if (processingCD.value) {
      return warn("Processing request. Aborting...");
    }

    processingCD.value = true;

    if (!_ref) {
      processingCD.value = false;
      return warn(
        "No HTML element or element ref is given to inject cookie declaration script. Skipping...",
      );
    }

    if (!_options.cookiebotId) {
      processingCD.value = false;
      return warn("No Cookiebot ID found. Please set a valid ID");
    }

    if (
      document.getElementById(CD_NAME) !== null ||
      document.querySelector(`[data-cp-id=${CD_NAME}]`) !== null
    ) {
      processingCD.value = false;
      return warn("Consent page already initialized. Skipping...");
    }

    const script = await createScriptWithOptions(
      toScriptAttributes({
        "data-cp-id": CD_NAME,
        ...getOptionAttributes(_options),
      }),
      COOKIE_DECLARATION_URL(_options.cookiebotId),
      true,
    );

    await _ref.appendChild(script);

    processingCD.value = false;
  }

  async function destroyConsentBanner() {
    window.Cookiebot = undefined;
    window.CookieConsent = undefined;
    window.CookieConsentDialog = undefined;

    await removeScript(document.head, BANNER_ID);
  }

  async function destroyCookieDeclaration(ref: MaybeRef<HTMLElement | null>) {
    const _ref = unref(ref);

    if (!_ref) {
      return warn("No HTML element or element ref is given. Aborting...");
    }

    const scriptEl = document.getElementById(CD_NAME);
    const createdScriptEl = document.querySelector<HTMLScriptElement>(
      `[data-cp-id=${CD_NAME}]`,
    );

    if (scriptEl) {
      await removeScript(_ref, CD_NAME);
    }

    if (createdScriptEl) {
      await removeScript(_ref, createdScriptEl);
    }

    _ref.innerHTML = "";
  }

  async function resetConsentBanner() {
    await destroyConsentBanner();
    await consentBanner();
  }

  function renew() {
    if (typeof window.Cookiebot?.renew === "function") {
      return window.Cookiebot.renew();
    }

    warn("Not able to renew consent. Cookiebot instance is not defined.");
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
