import type { ICookiebotConsentProps } from "./types.js";

/** What the visitor allows, as `useCookiebotConsent()` returns it */
export interface ICookiebotConsent extends Pick<
  ICookiebotConsentProps,
  "necessary" | "preferences" | "statistics" | "marketing"
> {
  /** Whether the visitor has answered, now or during an earlier visit */
  hasResponse: boolean;
}

/** The consent on the server, and until the visitor has answered */
export const NO_CONSENT: ICookiebotConsent = {
  necessary: true,
  preferences: false,
  statistics: false,
  marketing: false,
  hasResponse: false,
};

let lastConsent = NO_CONSENT;

/**
 * Get what the visitor allows. The object stays the same until that changes.
 *
 * It keeps the last answer while Cookiebot has none, because the consent is still
 * valid when the banner is opened again, destroyed or loaded again.
 */
export function getConsent() {
  const cookiebot = window.Cookiebot;

  // Opening the banner again only resets `hasResponse`, not the answer itself
  if (
    !cookiebot?.consent ||
    !(cookiebot.hasResponse || cookiebot.consented || cookiebot.declined)
  ) {
    return lastConsent;
  }

  const { necessary, preferences, statistics, marketing } = cookiebot.consent;
  const consent: ICookiebotConsent = {
    necessary,
    preferences,
    statistics,
    marketing,
    hasResponse: true,
  };

  if (JSON.stringify(consent) !== JSON.stringify(lastConsent)) {
    lastConsent = consent;
  }

  return lastConsent;
}

/**
 * Call a function when the visitor answers or changes their consent, and when
 * Cookiebot has read the answer of an earlier visit.
 *
 * @returns A function to stop
 */
export function watchConsent(callback: () => void) {
  window.addEventListener("CookiebotOnConsentReady", callback);

  return () => window.removeEventListener("CookiebotOnConsentReady", callback);
}
