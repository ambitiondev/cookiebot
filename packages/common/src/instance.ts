import { CONSENT_BANNER_URL } from "./urls.js";

/**
 * Let Cookiebot run the marked scripts on the page, if there is consent. Without
 * consent, Cookiebot would fire its `CookiebotOnTagsExecuted` event too early.
 * It only does that once, so it wouldn't fire anymore after consent.
 */
export function runCookiebotScripts() {
  if (
    typeof window.Cookiebot?.runScripts === "function" &&
    window.Cookiebot.consented === true
  ) {
    window.Cookiebot.runScripts();
  }
}

/** Ask for consent again. Returns `false` if Cookiebot isn't available. */
export function renewCookiebot() {
  if (typeof window.Cookiebot?.renew !== "function") return false;

  window.Cookiebot.renew();

  return true;
}

/** Show the banner again, so it's in the current language */
function showBannerAgain() {
  if (window.Cookiebot?.consented || window.Cookiebot?.declined) {
    renewCookiebot();
  } else {
    window.Cookiebot?.show();
  }
}

// Cookiebot is still busy when it sends the event, so wait until it's done
const showBannerAgainLater = () => setTimeout(showBannerAgain);

/**
 * Change the language of the consent banner. Call this every time the language
 * of the app changes.
 *
 * Cookiebot reads the language from its script tag every time it shows the
 * banner, so it doesn't have to be loaded again. A banner that is open is shown
 * again, a closed one stays closed.
 */
export function setBannerCulture(culture: string) {
  const script = document.querySelector<HTMLElement>(
    `script[src="${CONSENT_BANNER_URL}"]`,
  );

  if (!script || script.dataset.culture === culture) return;

  script.dataset.culture = culture;

  if (window.CookieConsentDialog?.visible) {
    showBannerAgain();
  } else if (
    window.Cookiebot?.hasResponse === false &&
    !document.getElementById("CybotCookiebotDialog")
  ) {
    // The first banner is still loading, in the previous language
    window.addEventListener(
      "CookiebotOnDialogDisplay",
      showBannerAgainLater,
      { once: true },
    );
  }
}

/** Remove what Cookiebot has added to the window, so it can be loaded again */
export function clearCookiebot() {
  window.Cookiebot = undefined;
  window.CookieConsent = undefined;
  window.CookieConsentDialog = undefined;
}
