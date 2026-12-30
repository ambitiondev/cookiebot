import { getBannerAttributes } from "./attributes.js";
import {
  BANNER_ID,
  getHtmlBannerOptions,
  HTML_BANNER_ATTRIBUTE,
} from "./banner.js";
import { addCookieDeclaration, removeCookieDeclaration } from "./declaration.js";
import { clearCookiebot, renewCookiebot } from "./instance.js";
import { createScript } from "./script.js";
import type { ICookiebotScriptOptions } from "./types.js";
import { CONSENT_BANNER_URL } from "./urls.js";

const MISSING_ID = "No Cookiebot ID found. Please set a valid ID";

interface Context {
  /** Called every time, so it can return the current options */
  getOptions: () => ICookiebotScriptOptions;
  warn: (message: string) => void;
}

/** Everything an app can do with Cookiebot, for packages without a head manager */
export function createCookiebot({ getOptions, warn }: Context) {
  return {
    addBanner() {
      if (!getOptions().cookiebotId) warn(MISSING_ID);

      const existingScript = document.getElementById(BANNER_ID);

      if (!existingScript) {
        // Cookiebot can only block scripts that run after it
        document.head.prepend(
          createScript(
            CONSENT_BANNER_URL,
            { id: BANNER_ID, ...getBannerAttributes(getOptions()) },
            // Runs before other scripts that are added later and keep their order
            false,
          ),
        );
      } else if (!existingScript.hasAttribute(HTML_BANNER_ATTRIBUTE)) {
        warn("Consent banner already initialized. Skipping...");
      }
    },

    removeBanner() {
      // They are gone after this, and a new banner needs them
      getHtmlBannerOptions();
      clearCookiebot();

      document.getElementById(BANNER_ID)?.remove();
    },

    addDeclaration(element: HTMLElement | null) {
      const options = getOptions();
      const { cookiebotId } = options;

      if (!element) {
        return warn(
          "No HTML element or element ref is given to inject cookie declaration script. Skipping...",
        );
      }

      if (!cookiebotId) {
        return warn(MISSING_ID);
      }

      if (!addCookieDeclaration(element, { ...options, cookiebotId })) {
        warn("Consent page already initialized. Skipping...");
      }
    },

    removeDeclaration(element: HTMLElement | null) {
      if (!element) {
        return warn("No HTML element or element ref is given. Aborting...");
      }

      removeCookieDeclaration(element);
    },

    renew() {
      if (!renewCookiebot()) {
        warn("Not able to renew consent. Cookiebot instance is not defined.");
      }
    },
  };
}
