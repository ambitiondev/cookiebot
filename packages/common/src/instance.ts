import {
  getPageCulture,
  PAGE_CULTURE,
  PAGE_CULTURE_ATTRIBUTE,
} from "./page-culture.js";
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

/**
 * Open the banner again, so the visitor can change their consent.
 *
 * @returns `false` if Cookiebot isn't available
 */
export function renewCookiebot() {
  if (typeof window.Cookiebot?.renew !== "function") return false;

  window.Cookiebot.renew();

  return true;
}

/** Show the banner, also when the visitor has already answered */
const showBanner = () => window.Cookiebot?.show();

/** Cookiebot is still busy when it sends the event, so wait until it's done */
const showBannerLater = () => setTimeout(showBanner);

/**
 * Change the language of the consent banner. Call this every time the language
 * of the app changes. With `page`, it follows the language of the page.
 *
 * Cookiebot reads the language from its script tag every time it shows the
 * banner, so it doesn't have to be loaded again. A banner that is open is shown
 * again, a closed one stays closed.
 *
 * @param option - Language like `nl`, or `page`
 */
export function setBannerCulture(option: string) {
  const script = document.querySelector<HTMLElement>(
    `script[src="${CONSENT_BANNER_URL}"]`,
  );

  if (!script) return;

  const usesPage = option === PAGE_CULTURE;
  const culture = usesPage ? getPageCulture() : option;

  if (usesPage) script.setAttribute(PAGE_CULTURE_ATTRIBUTE, "true");
  else script.removeAttribute(PAGE_CULTURE_ATTRIBUTE);

  if (!culture || script.dataset.culture === culture) return;

  script.dataset.culture = culture;

  if (window.CookieConsentDialog?.visible) {
    showBanner();
  } else if (
    window.Cookiebot?.hasResponse === false &&
    !document.getElementById("CybotCookiebotDialog")
  ) {
    // The first banner is still loading, in the previous language
    window.addEventListener("CookiebotOnDialogDisplay", showBannerLater, {
      once: true,
    });
  }
}

/** Remove what Cookiebot has added to the window, so it can be loaded again */
export function clearCookiebot() {
  window.Cookiebot = undefined;
  window.CookieConsent = undefined;
  window.CookieConsentDialog = undefined;
}
