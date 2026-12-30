/**
 * Stand-in for uc.js that does the same to the page as the real one: it holds
 * back scripts, replaces them after consent, and shows a banner in the culture of
 * its script tag. It never touches scripts with a `data-cookieconsent` attribute,
 * until it runs them.
 *
 * The real one only knows what to block after it has loaded the results of a scan.
 * It releases the rest then. Here, everything counts as found, except for elements
 * with "unknown" in their URL. Until then, it only holds back scripts, and replaces
 * iframes, images and media with a copy that it keeps in a queue.
 */
export const fakeBanner = `(() => {
  const tag = document.currentScript;
  const { blockingmode, autoblockInjectedScripts } = tag.dataset;
  const auto = blockingmode === "auto";
  const injected = new WeakSet();
  const create = document.createElement;

  // Marks the copies, like the real one
  function insertCopy(copy, original) {
    copy.CB_isClone = 1;
    injected.add(copy);
    original.parentNode.insertBefore(copy, original);
    original.parentNode.removeChild(original);
  }

  const MEDIA = /^(IFRAME|IMG|EMBED|VIDEO|AUDIO|SOURCE)$/;
  const queue = [];
  const scripts = [];
  let accepted = false;
  let isScanned = false;

  function blockMedia(node) {
    if (!node.hasAttribute("src")) return false;
    node.setAttribute("data-cookieblock-src", node.getAttribute("src"));
    node.removeAttribute("src");

    return true;
  }

  function postponeMedia(node) {
    if (node.nodeName === "IMG" && node.src.startsWith(location.origin)) return;
    if (!blockMedia(node)) return;

    const copy = node.cloneNode(true);

    insertCopy(copy, node);
    queue.push(copy);
  }

  function processMedia(node) {
    if (node.consentProcessed) return;
    node.consentProcessed = "1";
    blockMedia(node);

    const url = node.getAttribute("data-cookieblock-src");

    if (url === null) return;
    if (url.includes("unknown")) {
      node.setAttribute("src", url);
      node.removeAttribute("data-cookieblock-src");
      if (node.nodeName !== "SOURCE") return;
    } else {
      node.setAttribute("data-cookieconsent", "marketing");
    }

    const copy = node.cloneNode(true);

    copy.consentProcessed = "1";
    insertCopy(copy, node);
  }

  window.__calls.load++;
  window.__firstCulture = tag.dataset.culture;
  window.__ran.push("cookiebot");

  function hold(script) {
    script.type = "text/plain";
    script.setAttribute("data-cookieconsent", "marketing");
  }

  // The real one adds its own scripts before the first one of the page
  const config = create.call(document, "script");
  const [first] = document.scripts;

  config.src = "https://consentcdn.cookiebot.com/config.js";
  first.parentNode.insertBefore(config, first);

  const style = create.call(document, "style");

  style.id = "CookieConsentStateDisplayStyles";
  style.textContent = ".cookieconsent-optin { display: none }";
  document.head.append(style);

  // Scripts in the HTML
  new MutationObserver((records) => {
    for (const { addedNodes } of records) {
      for (const node of addedNodes) {
        if (
          auto &&
          MEDIA.test(node.nodeName) &&
          !node.CB_isClone &&
          !node.hasAttribute("data-cookieconsent") &&
          !(isScanned && accepted === true)
        ) {
          if (isScanned) processMedia(node);
          else postponeMedia(node);
        }
        if (!auto || node.nodeName !== "SCRIPT" || injected.has(node)) continue;
        if (accepted === true || node === tag) continue;
        if (node.hasAttribute("data-cookieconsent")) continue;
        if (node.src.startsWith("https://consent.cookiebot.com/")) continue;
        node.type = "text/plain";
        scripts.push(node);
        if (isScanned) processScripts();
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });

  // Scripts added by JavaScript are checked when they get a URL
  document.createElement = function (...args) {
    const element = create.apply(this, args);

    injected.add(element);
    if (!autoblockInjectedScripts || element.tagName !== "SCRIPT") return element;

    const { setAttribute } = element;
    const { get, set } = Object.getOwnPropertyDescriptor(
      HTMLScriptElement.prototype,
      "src",
    );
    const check = (url) => {
      if (accepted === true) return;
      if (element.hasAttribute("data-cookieconsent")) return;
      if (url.startsWith("https://consent.cookiebot.com/")) return;
      hold(element);
    };

    Object.defineProperty(element, "src", {
      configurable: true,
      enumerable: true,
      get: () => get.call(element),
      set(url) {
        check(String(url));
        set.call(element, url);
      },
    });
    element.setAttribute = (name, value) => {
      if (name === "src") check(value);
      setAttribute.call(element, name, value);
    };

    return element;
  };

  function showDialog() {
    document.getElementById("CybotCookiebotDialog")?.remove();

    const dialog = create.call(document, "div");

    dialog.id = "CybotCookiebotDialog";
    dialog.textContent = document.getElementById(tag.id)?.dataset.culture;
    document.body.insertBefore(dialog, document.body.firstChild);
    window.CookieConsentDialog = { visible: true };
  }

  const isAccepted = (element) =>
    accepted === true || accepted === element.dataset.cookieconsent;

  window.Cookiebot = window.CookieConsent = {
    consented: false,
    postPonedMutations: queue,
    hasResponse: false,
    renew: () => window.__calls.renew++,
    show() {
      window.__calls.show++;
      showDialog();
    },
    runScripts() {
      window.__calls.runScripts++;

      const marked = document.querySelectorAll(
        'script[type="text/plain"][data-cookieconsent]:not([data-cookieconsent="ignore"])',
      );

      for (const script of marked) {
        if (!isAccepted(script)) continue;

        const copy = create.call(document, "script");
        const { nextElementSibling, parentNode } = script;

        for (const { name, value } of script.attributes) {
          copy.setAttribute(name, value);
        }
        copy.type = "text/javascript";
        copy.text = script.text;
        // Unlike the other copies, the real one doesn't mark this one
        parentNode.removeChild(script);
        parentNode.insertBefore(copy, nextElementSibling);
      }

      const blocked = document.querySelectorAll(
        "[data-cookieconsent][data-cookieblock-src]",
      );

      for (const element of blocked) {
        if (!isAccepted(element)) continue;
        element.src = element.dataset.cookieblockSrc;
        element.removeAttribute("data-cookieblock-src");
      }
    },
  };

  function processScripts() {
    for (const script of scripts.splice(0)) {
      if (script.type !== "text/plain") continue;
      if (script.src.includes("unknown")) {
        const copy = create.call(document, "script");

        copy.type = "text/javascript";
        copy.src = script.src;
        insertCopy(copy, script);
      } else {
        hold(script);
      }
    }
  }

  /** The results of the scan are in */
  function processScan() {
    isScanned = true;
    // Stops here when a copy is no longer on the page, like the real one
    queue.forEach(processMedia);
    processScripts();
    if (window.Cookiebot?.consented) window.Cookiebot.runScripts();
  }

  window.__answer = (answer) => {
    const consented = answer !== false;

    accepted = answer;
    Object.assign(window.Cookiebot, { consented, hasResponse: true });
    window.CookieConsentDialog = { visible: false };
    document.getElementById("CybotCookiebotDialog")?.remove();
    if (consented) window.Cookiebot.runScripts();
  };

  // As soon as there is a body, which is before React starts
  function start() {
    setTimeout(processScan, 300);
    if (window.__returning) window.__answer(true);
    else showDialog();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    setTimeout(start);
  }
})()`;

/** Stand-in for cd.js, which only fills the first declaration on the page */
export const fakeDeclaration = `(() => {
  const script = document.querySelector('script[src$="/cd.js"]');

  if (!script || document.querySelector(".CookieDeclaration")) return;

  const content = document.createElement("div");

  content.className = "CookieDeclaration";
  content.textContent = script.dataset.culture;
  script.after(content);
})()`;
