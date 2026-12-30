import { getOptionAttributes } from "./attributes.js";
import { createScript } from "./script.js";
import type {
  ICookiebotPluginOptions,
  ICookiebotScriptOptions,
} from "./types.js";
import { COOKIE_DECLARATION_URL } from "./urls.js";

const DECLARATION_ID = "AppCookiebotCookieDeclaration";
const SELECTOR = `#${DECLARATION_ID}, [data-cp-id="${DECLARATION_ID}"]`;

/**
 * Add the cookie declaration to an element. Returns `false` if the element
 * already has one.
 */
export function addCookieDeclaration(
  element: HTMLElement,
  options: ICookiebotPluginOptions & ICookiebotScriptOptions,
) {
  if (element.querySelector(SELECTOR)) return false;

  // Cookiebot only fills the first declaration on the page. That can be the one
  // of the previous page, which is still there during a transition.
  document.querySelector(SELECTOR)?.remove();

  element.appendChild(
    createScript(COOKIE_DECLARATION_URL(options.cookiebotId), {
      "data-cp-id": DECLARATION_ID,
      ...getOptionAttributes(options),
    }),
  );

  return true;
}

/** Remove the cookie declaration, which is everything inside of the element */
export function removeCookieDeclaration(element: HTMLElement) {
  element.innerHTML = "";
}
