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

/** Everything that has to happen when the app changes the page */
export function watchPage() {
  runNewScripts();
  followPageCulture();
}
