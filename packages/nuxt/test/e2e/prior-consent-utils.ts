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
  "config-inline",
  "marked",
  "page",
  "page-critical",
];

/**
 * Stand-in for uc.js that holds back scripts like the real one. With blocking
 * mode "auto" that's every script that comes after it and isn't marked as
 * "ignore". Otherwise it's only the scripts that are marked with a category.
 */
const fakeBlockingBanner = `
  window.__ran.push("cookiebot");

  const auto = document.currentScript.dataset.blockingmode === "auto";
  const held = new Set();

  function hold(node) {
    if (!(node instanceof HTMLScriptElement)) return;
    if (node.src.startsWith("https://consent.cookiebot.com/")) return;

    const category = node.dataset.cookieconsent;
    const executable = ["", "module", "text/javascript"].includes(node.type);

    if (category === "ignore") return;
    if (category || (auto && executable && !window.Cookiebot.consented)) {
      node.type = "text/plain";
      held.add(node);
    }
  }

  // Scripts in the HTML
  new MutationObserver((records) =>
    records.forEach((record) => record.addedNodes.forEach(hold)),
  ).observe(document, { childList: true, subtree: true });

  // Scripts added by JavaScript, which run before the observer sees them
  for (const method of ["appendChild", "insertBefore"]) {
    const original = Node.prototype[method];

    Node.prototype[method] = function (node, ...rest) {
      hold(node);
      return original.call(this, node, ...rest);
    };
  }

  window.Cookiebot = {
    consented: false,
    declined: false,
    runScripts() {
      for (const node of held) {
        const script = document.createElement("script");

        for (const { name, value } of node.attributes) {
          if (name !== "type") script.setAttribute(name, value);
        }
        script.dataset.cookieconsent = "ignore";
        script.text = node.text;
        held.delete(node);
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
