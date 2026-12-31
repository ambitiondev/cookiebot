import type { ICookiebotConsentProps } from "./types.js";

/** What the visitor allows, as `useCookiebotConsent()` returns it */
export interface ICookiebotConsent extends Pick<
  ICookiebotConsentProps,
  "necessary" | "preferences" | "statistics" | "marketing"
> {
  /** Whether the visitor has answered, now or during an earlier visit */
  hasResponse: boolean;
}

/** The consent to start with: on the server, and until the visitor has answered */
export const CONSENT = {
  necessary: true,
  preferences: false,
  statistics: false,
  marketing: false,
  hasResponse: false,
} as const satisfies ICookiebotConsent;

/** When there can be a new answer, or the visitor has to answer again */
const CONSENT_EVENTS = ["CookiebotOnConsentReady", "CookiebotOnDialogDisplay"];

let lastConsent: ICookiebotConsent = CONSENT;

/**
 * Get what the visitor allows. The object stays the same until that changes.
 *
 * It keeps the last answer when the banner is destroyed, because the consent is
 * still valid then.
 */
export function getConsent() {
  const cookiebot = window.Cookiebot;

  if (cookiebot?.consent) {
    const { necessary, preferences, statistics, marketing } = cookiebot.consent;
    const consent: ICookiebotConsent = {
      necessary,
      preferences,
      statistics,
      marketing,
      // Opening the banner again only resets the first one, and keeps the answer
      hasResponse:
        cookiebot.hasResponse || cookiebot.consented || cookiebot.declined,
    };
    const isSame = JSON.stringify(consent) === JSON.stringify(lastConsent);

    lastConsent = isSame ? lastConsent : consent;
  }

  return lastConsent;
}

/**
 * Call a function when the consent can have changed, also when Cookiebot has read
 * the answer of an earlier visit.
 *
 * @returns A function to stop
 */
export function watchConsent(callback: () => void) {
  CONSENT_EVENTS.forEach((name) => window.addEventListener(name, callback));

  return () =>
    CONSENT_EVENTS.forEach((name) =>
      window.removeEventListener(name, callback),
    );
}
