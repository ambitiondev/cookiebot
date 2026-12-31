import { createPage, url } from "@nuxt/test-utils/e2e";
import type { Page } from "playwright-core";

declare global {
  interface Window {
    /** Names of the scripts that ran, in order */
    __ran: string[];
    __track: (name: string) => void;
    __answer: (consented: boolean) => void;
    /** Whether the visitor gave consent on an earlier visit */
    __returning: boolean;
  }
}

/** Every custom script on the homepage of the fixture */
export const TRACKERS = [
  "config",
  "config-async",
  "config-body",
  "config-first",
  "config-inline",
  "marked",
  "marked-inline",
  "page",
  "page-critical",
];

/**
 * Stand-in for uc.js that holds back scripts like the real one. It never touches
 * scripts that have a `data-cookieconsent` attribute, until it runs them.
 *
 * The real one only keeps holding back scripts that Cookiebot found in a scan of
 * the website, and releases the others. Here, every custom script counts as found.
 */
const fakeBlockingBanner = `
  window.__ran.push("cookiebot");

  const { blockingmode, autoblockInjectedScripts } =
    document.currentScript.dataset;
  const auto = blockingmode === "auto";
  const injected = new WeakSet();
  const clones = new WeakSet();

  function hold(node) {
    if (!(node instanceof HTMLScriptElement) || clones.has(node)) return;
    if (!auto || window.Cookiebot.consented) return;
    if (node.hasAttribute("data-cookieconsent")) return;
    if (node.src.startsWith("https://consent.cookiebot.com/")) return;
    if (!["", "module", "text/javascript"].includes(node.type)) return;

    node.type = "text/plain";
    node.dataset.cookieconsent = "marketing";
  }

  // Scripts in the HTML
  new MutationObserver((records) =>
    records.forEach((record) =>
      record.addedNodes.forEach((node) => injected.has(node) || hold(node)),
    ),
  ).observe(document, { childList: true, subtree: true });

  // Scripts added by JavaScript, which are only held back with an extra option
  const { createElement } = document;

  document.createElement = function (...args) {
    const element = createElement.apply(this, args);
    injected.add(element);
    return element;
  };

  for (const method of ["appendChild", "insertBefore"]) {
    const original = Node.prototype[method];

    Node.prototype[method] = function (node, ...rest) {
      if (autoblockInjectedScripts === "true") hold(node);
      return original.call(this, node, ...rest);
    };
  }

  window.Cookiebot = {
    consented: false,
    declined: false,
    runScripts() {
      const marked = document.querySelectorAll(
        'script[type="text/plain"][data-cookieconsent]',
      );

      for (const node of marked) {
        if (!window.Cookiebot.consented) return;

        // Keeps all attributes, except for the type
        const script = createElement.call(document, "script");

        for (const { name, value } of node.attributes) {
          script.setAttribute(name, value);
        }
        script.type = "text/javascript";
        script.text = node.text;
        clones.add(script);
        node.replaceWith(script);
      }
    },
  };

  window.__answer = (consented) => {
    window.Cookiebot.consented = consented;
    window.Cookiebot.declined = !consented;
    if (consented) window.Cookiebot.runScripts();
  };

  // A returning visitor, whose scripts are released before Nuxt has started
  if (window.__returning) {
    window.Cookiebot.consented = true;
    document.addEventListener("readystatechange", () => {
      if (document.readyState === "interactive") window.Cookiebot.runScripts();
    });
  }
`;

/**
 * Open a page with trackers that register themselves and set a cookie. Cookiebot
 * answers slower than the trackers, so it can only be first if they wait for it.
 */
export async function openTrackedPage(
  path: string,
  { returning = false } = {},
) {
  const page = await createPage();

  await page.addInitScript((returning) => {
    window.__returning = returning;
    window.__ran = [];
    window.__track = (name) => {
      window.__ran.push(name);
      document.cookie = `${name}=1`;
    };
  }, returning);
  await page.route("https://tracker.test/**", (route) => {
    const name = new URL(route.request().url()).pathname.slice(1, -3);

    return route.fulfill({
      contentType: "text/javascript",
      body: `window.__track("${name}")`,
    });
  });
  await page.route("https://consent.cookiebot.com/**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    await route.fulfill({
      contentType: "text/javascript",
      body: fakeBlockingBanner,
    });
  });
  await page.goto(url(path), { waitUntil: "load" });

  return page;
}

/** The scripts that ran, after giving late ones a moment to show up */
export async function getRanScripts(page: Page) {
  await page.waitForTimeout(500);

  return page.evaluate(() => window.__ran);
}

export const getCookies = (page: Page) =>
  page.evaluate(() => document.cookie.split("; ").filter(Boolean));
