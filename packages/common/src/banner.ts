import { PAGE_CULTURE } from "./page-culture.js";
import type { ICookiebotScriptOptions } from "./types.js";

/** ID of the script tag of the consent banner */
export const BANNER_ID = "AppCookiebotConsentBanner";

/** Marks a banner that was already in the HTML, before the app started */
export const HTML_BANNER_ATTRIBUTE = "data-cookiebot-html";

let options: ICookiebotScriptOptions | undefined;

/**
 * Get the options from the banner that was already in the HTML, so they only
 * have to be set in one place. They are kept, because the tag is gone after the
 * banner is destroyed.
 *
 * @returns The options, or `undefined` if the HTML has no banner
 */
export function getHtmlBannerOptions() {
  if (options || typeof document === "undefined") return options;

  const script = document.getElementById(BANNER_ID);

  if (!script?.hasAttribute(HTML_BANNER_ATTRIBUTE)) return undefined;

  const {
    cbid,
    type,
    level,
    culture,
    pageCulture,
    blockingmode,
    consentmode,
  } = script.dataset;

  options = {
    cookiebotId: cbid,
    type,
    level,
    culture: pageCulture === "true" ? PAGE_CULTURE : culture,
    blockingMode: blockingmode,
    consentmode: consentmode === "true" ? true : consentmode,
    nonce: script.nonce || undefined,
  } as ICookiebotScriptOptions;

  return options;
}
