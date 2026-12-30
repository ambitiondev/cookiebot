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

/** Remove what Cookiebot has added to the window, so it can be loaded again */
export function clearCookiebot() {
  window.Cookiebot = undefined;
  window.CookieConsent = undefined;
  window.CookieConsentDialog = undefined;
}
