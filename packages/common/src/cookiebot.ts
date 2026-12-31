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
  /** Shows a warning to the developer */
  warn: (message: string) => void;
}

/**
 * Everything an app can do with Cookiebot, for packages without a head manager.
 *
 * @param context - How the package gets its options, and how it shows warnings
 * @returns Functions to add and remove the banner and the declaration
 */
export function createCookiebot({ getOptions, warn }: Context) {
  return {
    /** Add the consent banner, if it isn't on the page yet */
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

    /** Remove the consent banner, and what Cookiebot has added to the window */
    removeBanner() {
      // They are gone after this, and a new banner needs them
      getHtmlBannerOptions();
      clearCookiebot();

      document.getElementById(BANNER_ID)?.remove();
    },

    /** Add the cookie declaration to an element, or warn why that's not possible */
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

    /** Remove the cookie declaration, which is everything inside of the element */
    removeDeclaration(element: HTMLElement | null) {
      if (!element) {
        return warn("No HTML element or element ref is given. Aborting...");
      }

      removeCookieDeclaration(element);
    },

    /** Open the banner again, so the visitor can change their consent */
    renew() {
      if (!renewCookiebot()) {
        warn("Not able to renew consent. Cookiebot instance is not defined.");
      }
    },
  };
}
