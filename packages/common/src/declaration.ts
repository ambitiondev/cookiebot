import { getOptionAttributes } from "./attributes.js";
import { getPageCulture, PAGE_CULTURE } from "./page-culture.js";
import { createScript } from "./script.js";
import type {
  ICookiebotPluginOptions,
  ICookiebotScriptOptions,
} from "./types.js";
import { COOKIE_DECLARATION_URL } from "./urls.js";

const DECLARATION_ID = "AppCookiebotCookieDeclaration";
const SELECTOR = `#${DECLARATION_ID}, [data-cp-id="${DECLARATION_ID}"]`;

type DeclarationOptions = ICookiebotPluginOptions & ICookiebotScriptOptions;

/** The declaration that follows the language of the page */
let followed: { element: HTMLElement; options: DeclarationOptions } | undefined;

/**
 * Add the cookie declaration to an element.
 *
 * @param element - Element that Cookiebot has to fill
 * @param options - Options of Cookiebot, with the Cookiebot ID
 * @returns `false` if the element already has a declaration
 */
export function addCookieDeclaration(
  element: HTMLElement,
  options: DeclarationOptions,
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

  followed =
    options.culture === PAGE_CULTURE ? { element, options } : undefined;

  return true;
}

/**
 * Remove the cookie declaration, which is everything inside of the element.
 *
 * @param element - Element that was passed to `addCookieDeclaration()`
 */
export function removeCookieDeclaration(element: HTMLElement) {
  element.innerHTML = "";
}

/** Load the declaration again when the page has another language */
export function reloadCookieDeclaration() {
  const script = followed?.element.querySelector<HTMLElement>(SELECTOR);

  if (!followed || !script?.isConnected) return;
  if (script.dataset.culture === getPageCulture()) return;

  const { element, options } = followed;

  removeCookieDeclaration(element);
  addCookieDeclaration(element, options);
}
