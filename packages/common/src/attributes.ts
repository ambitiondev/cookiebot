import type { ICookiebotOptions, ICookiebotPluginOptions } from "./types.js";

type Attributes = Record<string, string>;

function normalizeConsentMode(consentmode?: ICookiebotOptions["consentmode"]) {
  if (consentmode === false || consentmode === "disabled") {
    return "disabled";
  }

  return consentmode === true ? "true" : undefined;
}

/** The attributes that the consent banner and the cookie declaration share */
export function getOptionAttributes(
  options: Partial<ICookiebotOptions>,
): Attributes {
  const attributes = {
    "data-type": options.type,
    "data-level": options.level,
    "data-culture": options.culture,
    "data-blockingmode": options.blockingMode,
    "data-consentmode": normalizeConsentMode(options.consentmode),
  };

  return Object.fromEntries(
    Object.entries(attributes).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
}

export function getBannerAttributes(
  options: Partial<ICookiebotPluginOptions>,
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

export const toScriptAttributes = (attributes: Attributes) =>
  Object.entries(attributes).map(([name, value]) => ({ name, value }));
