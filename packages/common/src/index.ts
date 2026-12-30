export * from "./attributes.js";
export * from "./instance.js";
export * from "./options.js";
export * from "./script.js";
export * from "./types.js";

export const CONSENT_BANNER_URL = "https://consent.cookiebot.com/uc.js";

export const COOKIE_DECLARATION_URL = (cookiebotId: string) =>
  `https://consent.cookiebot.com/${cookiebotId}/cd.js`;
