import {
  getPageCulture,
  PAGE_CULTURE,
  PAGE_CULTURE_ATTRIBUTE,
} from "./page-culture.js";
import type { ICookiebotOptions, ICookiebotScriptOptions } from "./types.js";

type Attributes = Record<string, string>;

function normalizeConsentMode(consentmode?: ICookiebotOptions["consentmode"]) {
  if (consentmode === false || consentmode === "disabled") {
    return "disabled";
  }

  return consentmode === true ? "true" : undefined;
}

/** The attributes that the consent banner and the cookie declaration share */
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
