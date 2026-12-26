import type { ICookiebotPluginOptions } from "@ambitiondev/cookiebot-common";

export const BANNER_ID = "AppCookiebotConsentBanner";

/** Marks the banner that the Vite plugin has added to the HTML */
export const VITE_ATTRIBUTE = "data-cookiebot-vite";

type Attributes = Record<string, string>;

function normalizeConsentMode(
  consentmode: ICookiebotPluginOptions["consentmode"] | undefined,
) {
  if (consentmode === false || consentmode === "disabled") {
    return "disabled";
  }

  return consentmode === true ? "true" : undefined;
}

/** The attributes that the consent banner and the cookie declaration share */
export function getOptionAttributes(
  options: Partial<ICookiebotPluginOptions>,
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
    id: BANNER_ID,
    "data-cbid": options.cookiebotId ?? "",
    fetchpriority: "high",
    ...getOptionAttributes(options),
    // Also block scripts that are added by JavaScript
    ...(options.blockingMode === "auto" && {
      "data-autoblock-injected-scripts": "true",
    }),
  };
}

export const toScriptAttributes = (attributes: Attributes) =>
  Object.entries(attributes).map(([name, value]) => ({ name, value }));
