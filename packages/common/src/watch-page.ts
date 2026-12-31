import { reloadCookieDeclaration } from "./declaration.js";
import { setBannerCulture } from "./instance.js";
import {
  getPageCulture,
  PAGE_CULTURE,
  PAGE_CULTURE_ATTRIBUTE,
} from "./page-culture.js";
import { runNewScripts } from "./run-scripts.js";
import { CONSENT_BANNER_URL } from "./urls.js";

const FOLLOWING_BANNER = `script[src="${CONSENT_BANNER_URL}"][${PAGE_CULTURE_ATTRIBUTE}="true"]`;

let isFollowing = false;

/** Keep the banner and declaration with `culture: "page"` in that language */
function followPageCulture() {
  if (isFollowing || typeof document === "undefined") return;
  isFollowing = true;

  /** Give the banner and declaration the language that the page has now */
  const update = () => {
    if (!getPageCulture()) return;
    if (document.querySelector(FOLLOWING_BANNER)) {
      setBannerCulture(PAGE_CULTURE);
    }
    reloadCookieDeclaration();
  };

  // The app can have changed the language already
  update();
  new MutationObserver(update).observe(document.documentElement, {
    attributeFilter: ["lang"],
  });
}

/**
 * Keep Cookiebot up to date when the app changes the page. It runs new marked
 * scripts, and follows the language of the page with `culture: "page"`. Call this
 * when the app starts. Calling it again does nothing.
 */
export function watchPage() {
  runNewScripts();
  followPageCulture();
}
