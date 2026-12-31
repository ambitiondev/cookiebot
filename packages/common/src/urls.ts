/** URL of the script for the consent banner */
export const CONSENT_BANNER_URL = "https://consent.cookiebot.com/uc.js";

/** Get the URL of the script for the cookie declaration of a Cookiebot ID */
export const COOKIE_DECLARATION_URL = (cookiebotId: string) =>
  `https://consent.cookiebot.com/${cookiebotId}/cd.js`;
