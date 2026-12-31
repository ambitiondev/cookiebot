import { createPage, url } from "@nuxt/test-utils/e2e";
import type { Page } from "playwright-core";
import { expect } from "vitest";

export const TEST_COOKIEBOT_ID = "11111111-2222-3333-4444-555555555555";
export const BANNER_SCRIPT = 'script[src="https://consent.cookiebot.com/uc.js"]';
export const DECLARATION_SCRIPT = `script[src="https://consent.cookiebot.com/${TEST_COOKIEBOT_ID}/cd.js"]`;

declare global {
  interface Window {
    __calls: {
      load: number;
      renew: number;
      runScripts: number;
      show: number;
    };
  }
}

/**
 * Stand-in for uc.js. Counts how often it is loaded and which methods are called.
 * Like the real script, it sets an ID on its own script tag.
 */
const fakeBanner = (consented: boolean, open: boolean) => `
  document.currentScript.id = "Cookiebot";
  window.__calls ??= { load: 0, renew: 0, runScripts: 0, show: 0 };
  window.__calls.load++;
  window.Cookiebot = {
    consented: ${consented},
    renew: () => window.__calls.renew++,
    runScripts: () => window.__calls.runScripts++,
    show: () => window.__calls.show++,
  };
  window.CookieConsentDialog = { visible: ${open} };
`;

/**
 * Stand-in for cd.js. Renders its content next to the script, inside the wrapper.
 */
const fakeDeclaration = `
  document.currentScript.insertAdjacentHTML(
    "afterend",
    '<div data-testid="declaration-content">Cookie declaration</div>',
  );
`;

/**
 * Open a page with all requests to Cookiebot replaced by the scripts above,
 * so the tests don't depend on the network or a real Cookiebot ID.
 */
export async function openPage(
  path: string,
  { consented = true, open = false } = {},
) {
  const page = await createPage();
  const logs: string[] = [];
  const errors: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "log") logs.push(message.text());
    if (message.type() === "error") errors.push(message.text());
  });

  await page.route("https://consent.cookiebot.com/**", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: route.request().url().endsWith("/cd.js")
        ? fakeDeclaration
        : fakeBanner(consented, open),
    }),
  );
  await page.goto(url(path), { waitUntil: "hydration" });

  return { page, logs, errors };
}

/**
 * Check that the banner script is in the page once and has run once. Waits a
 * moment first, because a duplicate would be added after hydration.
 */
export async function expectSingleBanner(page: Page) {
  await page.waitForFunction(() => window.__calls?.load > 0);
  await page.waitForTimeout(500);

  expect(await page.locator(BANNER_SCRIPT).count()).toBe(1);
  expect(await page.evaluate(() => window.__calls.load)).toBe(1);
}

/**
 * Switch the locale of the i18n fixture. Waits a moment, because Nuxt updates
 * the script tags after the page has changed.
 */
export async function switchLocale(page: Page, locale: string) {
  await page.getByTestId(locale).click();
  await page.waitForFunction(
    (isDutch) => /^\/nl(\/|$)/.test(location.pathname) === isDutch,
    locale === "nl",
  );
  await page.waitForTimeout(500);
}
