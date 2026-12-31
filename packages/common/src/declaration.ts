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
 * The declaration that Cookiebot is still loading. That can't be stopped, and a
 * second script would give a second declaration. So this one is used again.
 */
let loading:
  | {
      script: HTMLScriptElement;
      options: DeclarationOptions;
      /** Put the script in an element, and wait until Cookiebot has filled it */
      moveTo: (element: HTMLElement) => void;
    }
  | undefined;

/** Everything in the script tag that Cookiebot uses */
const getSettings = ({ src, dataset }: HTMLScriptElement) =>
  JSON.stringify([src, dataset]);

/** Keep track of a new script, until Cookiebot is done with it */
function startLoading(script: HTMLScriptElement, options: DeclarationOptions) {
  let usedSettings = getSettings(script);

  const observer = new MutationObserver((records) => {
    // Cookiebot adds an ID when it reads the settings. With automatic blocking,
    // it delays the "load" event, so that one comes too late.
    if (records.some(({ target }) => target === script)) {
      usedSettings = getSettings(script);
      // It gets the content with a second script
      document
        .querySelector('script[src*="/cdreport.js"]')
        ?.addEventListener("error", stopLoading);
    }

    const element = script.parentElement;
    const isFilled = records.some(({ addedNodes }) =>
      Array.from(addedNodes).some((node) => node instanceof HTMLDivElement),
    );

    if (!loading || !element || !isFilled) return;

    const lastOptions = loading.options;

    stopLoading();

    // They have changed too late for Cookiebot
    if (script.isConnected && getSettings(script) !== usedSettings) {
      removeCookieDeclaration(element);
      addCookieDeclaration(element, lastOptions);
    }
  });

  function stopLoading() {
    observer.disconnect();
    loading = undefined;
  }

  script.addEventListener("error", stopLoading);

  loading = {
    script,
    options,
    moveTo(element) {
      observer.disconnect();
      element.append(script);
      observer.observe(element, { childList: true });
      observer.observe(script, { attributeFilter: ["id"] });
    },
  };
}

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

  const script = createScript(COOKIE_DECLARATION_URL(options.cookiebotId), {
    "data-cp-id": DECLARATION_ID,
    ...getOptionAttributes(options),
  });

  if (loading) {
    for (const name of loading.script.getAttributeNames()) {
      if (name.startsWith("data-")) loading.script.removeAttribute(name);
    }
    Object.assign(loading.script.dataset, script.dataset);
    loading.script.src = script.src;
    loading.options = options;
  } else {
    // Cookiebot only fills the first declaration on the page. That can be the one
    // of the previous page, which is still there during a transition.
    document.querySelector(SELECTOR)?.remove();
    startLoading(script, options);
  }

  loading?.moveTo(element);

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
  // Cookiebot still needs its script, or it shows an error
  if (loading && element.contains(loading.script)) {
    loading.moveTo(document.createElement("div"));
  }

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
