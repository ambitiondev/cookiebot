import { CONSENT_BANNER_URL } from "@ambitiondev/cookiebot-common";

import { SHARE_PAGE } from "./share-page-text.js";
import { sharePage, type SharedPage } from "./share-page.js";

/**
 * Get the script that has to run before Cookiebot, as text for in the HTML.
 *
 * @param options - Whether Cookiebot blocks automatically, and where the scripts
 * of the app are if they're on a CDN
 */
export const getHeadScript = (options: {
  autoBlocking: boolean;
  cdnUrl?: string;
}) => {
  // The options are in a script, so they can't end it
  const json = JSON.stringify({ ...options, isInHtml: true });

  return `(${SHARE_PAGE})("${CONSENT_BANNER_URL}",${json.replace(/</g, "\\u003c")})`;
};

/** For apps without server-side rendering, where React adds everything itself */
export const sharePageInBrowser = () =>
  sharePage(CONSENT_BANNER_URL, { autoBlocking: true });

/**
 * React has found its elements, so the banner can be at the start of the page.
 * That's where Cookiebot wants it, so it's the first thing for a keyboard or
 * screen reader.
 */
export function putBannerFirst() {
  const { activeElement } = document;
  const body: HTMLElement & Partial<Record<"moveBefore", Node["insertBefore"]>> =
    document.body;
  const { firstChild } = body;
  const page = window as unknown as SharedPage;

  delete (body as Partial<HTMLElement>).insertBefore;

  for (const banner of page.__cookiebotReact?.splice(0) ?? []) {
    if (!banner.isConnected) continue;

    // Keeps the focus and scroll position, but not every browser has it
    (body.moveBefore ?? body.insertBefore).call(body, banner, firstChild);
  }

  if (document.activeElement !== activeElement) {
    (activeElement as HTMLElement).focus({ preventScroll: true });
  }

  // React has cleared the page, because it couldn't use the HTML of the server
  if (
    window.CookieConsentDialog?.visible &&
    !document.getElementById("CybotCookiebotDialog")
  ) {
    window.Cookiebot?.show();
  }
}
