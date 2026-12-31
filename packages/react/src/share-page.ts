type Copy = Element & { CB_isClone?: 1 };

export type SharedPage = Omit<Window, "CookieConsent"> & {
  CookieConsent?: { postPonedMutations?: Element[] };
  /** The parts of the banner that have to be put back at the start of the page */
  __cookiebotReact?: Element[];
};

/**
 * Lets Cookiebot and React change the same page:
 *
 * - React takes over the HTML of the server, and needs to find its own elements
 *   there. Cookiebot adds its elements before those of React, so React would take
 *   the wrong ones and build the whole page again.
 * - Cookiebot replaces an element with a copy to block or run it. React crashes
 *   when it removes the original later, so the original is put back.
 * - With `culture="page"`, the server doesn't know the language of the page.
 * - With automatic blocking, Cookiebot holds back every script that it doesn't
 *   know. Next.js and TanStack Start have no hook to mark the scripts of the app,
 *   so that happens here.
 *
 * This also has to work before React starts, so it's added to the HTML as text.
 * That's why it can't use anything from outside this function.
 */
export function sharePage(
  bannerUrl: string,
  { autoBlocking = false, cdnUrl = "", isInHtml = false },
) {
  const page = window as unknown as SharedPage;

  if (page.__cookiebotReact) return;

  const movedBanners: Element[] = [];

  /** The start of the inline scripts that belong to the app */
  const APP_CODE = [
    // Next.js
    "self.__next_",
    "globalThis.TURBOPACK",
    'globalThis["TURBOPACK',
    // TanStack Start
    "self.$_TSR",
    "self.$R",
    "$_TSR",
    // React
    "$R",
    "requestAnimationFrame(function(){$R",
  ];

  /** Whether something on the page is a script tag */
  const isScript = (node: Node): node is HTMLScriptElement =>
    node.nodeName === "SCRIPT";

  /** Tell Cookiebot that this script can always run */
  function ignore(script: HTMLScriptElement) {
    script.setAttribute("data-cookieconsent", "ignore");
  }

  /** Get the parts of a URL, or `undefined` if it's invalid */
  function parseUrl(url: string) {
    try {
      return new URL(url, location.href);
    } catch {
      // Browsers just skip a script with an invalid URL
      return undefined;
    }
  }

  const appUrls = [parseUrl("/"), cdnUrl ? parseUrl(cdnUrl) : undefined];

  /** Whether a URL is on the domain of the app, or on its CDN */
  const isFromApp = (url: string) =>
    appUrls.some((appUrl) => appUrl && url.startsWith(appUrl.href));

  /** Other websites can use Next.js as well, for example for a widget */
  function isNextScript(url: string) {
    const parsed = parseUrl(url);

    return (
      parsed !== undefined &&
      isFromApp(parsed.href) &&
      parsed.pathname.includes("/_next/static/")
    );
  }

  /** Let Cookiebot leave a script alone, if it belongs to the app itself */
  function markAppScript(script: HTMLScriptElement) {
    if (script.hasAttribute("data-cookieconsent")) return;

    const code = script.text.trimStart().replace(/^\(/, "");
    const isAppScript = script.src
      ? isNextScript(script.src) ||
        (script.type === "module" && isFromApp(script.src))
      : APP_CODE.some((start) => code.startsWith(start));

    if (!isAppScript) return;

    ignore(script);
    // Cookiebot has already blocked it when the browser got its code later
    if (script.type === "text/plain") script.removeAttribute("type");
  }

  /** Cookiebot reads the language as soon as it runs, before React starts */
  function setPageCulture(script: HTMLScriptElement) {
    const { culture, pageCulture } = script.dataset;
    const [language] = document.documentElement.lang.split(/[-_]/);

    if (pageCulture && !culture && language) {
      script.dataset.culture = language.toLowerCase();
    }
  }

  /** The HTML can arrive in parts, so a script can be there before its code */
  function markUnfinishedScripts(records: MutationRecord[]) {
    for (const { target } of records) {
      const script = isScript(target) ? target : target.parentNode;

      if (script && isScript(script)) markAppScript(script);
    }
  }

  /** React skips unknown scripts and styles, but only with these attributes */
  function hideFromReact(element: Element) {
    if (isScript(element)) element.setAttribute("async", "");
    else element.setAttribute("data-precedence", "cookiebot");
  }

  /** Let React skip the scripts and styles that Cookiebot adds */
  function hideCookiebot(element: Element) {
    const isCookiebot = isScript(element)
      ? element.src !== bannerUrl &&
        /^https:\/\/[\w.-]+\.cookiebot\.(com|eu)\//.test(element.src)
      : element.matches('style[id^="CookieConsent"], style[id^="Cybot"]');

    if (isCookiebot) hideFromReact(element);
  }

  /** Add the banner to the end of the page, until React has started */
  function moveBannersToEnd(body: HTMLElement) {
    const banner = '[id^="CybotCookiebot"]';

    body.insertBefore = (node, child) => {
      const isBanner =
        node instanceof Element &&
        (node.matches(banner) || node.querySelector(banner));

      if (isBanner) movedBanners.push(node);

      return Node.prototype.insertBefore.call(
        body,
        node,
        isBanner ? null : child,
      ) as typeof node;
    };
  }

  /** Cookiebot doesn't mark its copy when it runs a script after consent */
  function isCopy(element: Copy) {
    const category = element.getAttribute("data-cookieconsent");

    return (
      element.CB_isClone ||
      (isScript(element) &&
        element.type !== "text/plain" &&
        category !== null &&
        category !== "ignore")
    );
  }

  /** Get the URL of an element, also when Cookiebot blocks it */
  const getSource = (element: Element) =>
    element.getAttribute("data-cookieblock-src") ?? element.getAttribute("src");

  /** A script. The copy can still have to load, so it only moves. */
  function restoreScript(script: HTMLScriptElement, copy: Element) {
    // Otherwise Cookiebot would run it again
    ignore(script);

    // An inline script has already run, others still have to load
    if (!copy.hasAttribute("src")) {
      copy.remove();
    } else if (!Object.keys(script).some((key) => key.startsWith("__react"))) {
      // React still has to take over this part of the page
      hideFromReact(copy);
      document.head.append(copy);
    }
  }

  /** An iframe, image or video. The copy has what's needed to release it. */
  function restoreElement(element: Element, copy: Element) {
    const { setAttribute } = Element.prototype;
    // Until Cookiebot knows what to block, it keeps the copies in this list
    const queue = page.CookieConsent?.postPonedMutations;
    const index = queue?.indexOf(copy) ?? -1;

    if (queue && index >= 0) queue[index] = element;

    for (const { name, value } of Array.from(copy.attributes)) {
      setAttribute.call(element, name, value);
    }
    copy.remove();

    // When React changes the URL, it has to stay blocked. Cookiebot sets the same
    // URL to release it.
    element.setAttribute = (name, value) => {
      const blockedUrl = element.getAttribute("data-cookieblock-src");
      const isBlocked =
        name === "src" && blockedUrl !== null && blockedUrl !== value;

      setAttribute.call(
        element,
        isBlocked ? "data-cookieblock-src" : name,
        value,
      );
    };
  }

  /** Put the originals back that Cookiebot has replaced */
  function restoreOriginals(records: MutationRecord[], added: Copy[]) {
    const copies = added.filter(isCopy).reverse();

    if (!copies.length) return;

    // Backwards, so the next sibling is back before it's needed
    for (const { nextSibling, removedNodes, target } of records.reverse()) {
      for (const node of Array.from(removedNodes)) {
        if (!(node instanceof Element) || node.isConnected) continue;

        const index = copies.findIndex(
          (copy) =>
            copy !== node &&
            // A script can remove itself when it runs
            (copy.isConnected || isScript(copy)) &&
            copy.nodeName === node.nodeName &&
            copy.textContent === node.textContent &&
            getSource(copy) === getSource(node),
        );

        if (index < 0) continue;

        const [copy] = copies.splice(index, 1);

        target.insertBefore(
          node,
          nextSibling?.parentNode === target ? nextSibling : null,
        );
        if (isScript(node)) restoreScript(node, copy);
        else restoreElement(node, copy);
      }
    }
  }

  let isWaitingForBody = isInHtml;

  new MutationObserver((records) => {
    const added = records
      .flatMap(({ addedNodes }) => Array.from(addedNodes))
      .filter((node) => node instanceof Element);

    if (isWaitingForBody && document.body) {
      isWaitingForBody = false;
      moveBannersToEnd(document.body);
    }

    if (autoBlocking) markUnfinishedScripts(records);

    for (const element of added) {
      if (isScript(element)) {
        if (autoBlocking) markAppScript(element);
        setPageCulture(element);
      }
      hideCookiebot(element);
    }

    restoreOriginals(records, added);
  }).observe(document, { characterData: true, childList: true, subtree: true });

  /**
   * Next.js adds the code of the next page with JavaScript. Cookiebot checks
   * those scripts as soon as they get a URL, so they have to be marked before.
   */
  function markNextScripts() {
    const { createElement } = document;

    document.createElement = function (this: Document, ...args: [string]) {
      const element = createElement.apply(this, args);
      const { setAttribute } = element;
      const src = Object.getOwnPropertyDescriptor(element, "src");

      if (!isScript(element) || !src?.set) return element;

      Object.defineProperty(element, "src", {
        ...src,
        set(url) {
          if (isNextScript(String(url))) ignore(element);
          src.set?.call(element, url);
        },
      });
      element.setAttribute = (name, value) => {
        if (name === "src" && isNextScript(value)) ignore(element);
        setAttribute.call(element, name, value);
      };

      return element;
    } as typeof document.createElement;
  }

  if (autoBlocking) {
    Array.from(document.scripts).forEach(markAppScript);
    document.addEventListener(
      "load",
      ({ target }) => {
        if ((target as HTMLScriptElement).src === bannerUrl) markNextScripts();
      },
      true,
    );
  }

  page.__cookiebotReact = movedBanners;
}
