import {
  getPageCulture,
  PAGE_CULTURE,
  PAGE_CULTURE_ATTRIBUTE,
} from "./page-culture.js";
import type { ICookiebotOptions, ICookiebotScriptOptions } from "./types.js";

type Attributes = Record<string, string>;

/** Cookiebot only has a value to turn Google Consent Mode off, or to turn it on */
function normalizeConsentMode(consentmode?: ICookiebotOptions["consentmode"]) {
  if (consentmode === false || consentmode === "disabled") {
    return "disabled";
  }

  return consentmode === true ? "true" : undefined;
}

/**
 * Get the attributes that the consent banner and the cookie declaration share.
 *
 * @param options - Options of Cookiebot, where empty ones are left out
 * @returns The attributes for the script tag, by name
 */
export function getOptionAttributes(
  options: ICookiebotScriptOptions,
): Attributes {
  const usesPage = options.culture === PAGE_CULTURE;
  const attributes = {
    "data-type": options.type,
    "data-level": options.level,
    "data-culture": usesPage ? getPageCulture() : options.culture,
    [PAGE_CULTURE_ATTRIBUTE]: usesPage ? "true" : undefined,
    "data-blockingmode": options.blockingMode,
    "data-consentmode": normalizeConsentMode(options.consentmode),
    nonce: options.nonce,
  };

  return Object.fromEntries(
    Object.entries(attributes).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
}

/**
 * Get the attributes for the script tag of the consent banner, without its `src`.
 *
 * @param options - Options of Cookiebot, with the Cookiebot ID
 * @returns The attributes for the script tag, by name
 */
export function getBannerAttributes(
  options: ICookiebotScriptOptions,
): Attributes {
  return {
    "data-cbid": options.cookiebotId ?? "",
    fetchpriority: "high",
    ...getOptionAttributes(options),
    // Also block scripts that are added by JavaScript, like those of the next page
    ...(options.blockingMode === "auto" && {
      "data-autoblock-injected-scripts": "true",
    }),
  };
}
