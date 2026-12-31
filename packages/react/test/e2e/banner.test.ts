import type { Page } from "playwright-core";
import { describe, expect, test } from "vitest";

import {
  APPS,
  BANNER,
  COOKIEBOT_ID,
  DIALOG,
  navigate,
  setup,
  switchLanguage,
} from "./utils";

const getCalls = (page: Page) => page.evaluate(() => window.__calls);
const getCulture = (page: Page) =>
  page.locator(BANNER).getAttribute("data-culture");

describe.each(APPS)("banner in %s", (app) => {
  const { open } = setup(app, { TEST_BLOCKING_MODE: "none" });

  test("shows the banner once, with the ID of the server", async () => {
    const { errors, page } = await open();

    expect(await page.locator(BANNER).count()).toBe(1);
    expect(await page.locator(BANNER).getAttribute("data-cbid")).toBe(
      COOKIEBOT_ID,
    );
    expect(await getCalls(page)).toMatchObject({ load: 1, show: 0 });
    expect(errors).toEqual([]);
  });

  test("shows an open banner again in the new language", async () => {
    const { errors, page } = await open();

    expect(await page.locator(DIALOG).textContent()).toBe("en");
    await switchLanguage(page);

    expect(await page.locator(DIALOG).textContent()).toBe("nl");
    expect(await page.locator(BANNER).count()).toBe(1);
    expect(await getCulture(page)).toBe("nl");
    expect(await getCalls(page)).toMatchObject({ load: 1, show: 1 });

    await navigate(page, "About");
    expect(await getCulture(page)).toBe("nl");
    expect(errors).toEqual([]);
  });

  test("keeps an answered banner closed when the language changes", async () => {
    const { page } = await open("/", { returning: true });

    await switchLanguage(page);
    expect(await getCulture(page)).toBe("nl");
    expect(await page.locator(DIALOG).count()).toBe(0);
    expect(await getCalls(page)).toMatchObject({ load: 1, show: 0 });
  });

  test("follows the culture of a component, until it's gone", async () => {
    const { page } = await open("/methods");

    await page.getByTestId("own-culture").click();
    await page.waitForTimeout(100);
    expect(await getCulture(page)).toBe("fr");
    await page.getByTestId("change-own-culture").click();
    await page.waitForTimeout(100);
    expect(await getCulture(page)).toBe("es");

    await navigate(page, "Home");
    expect(await getCulture(page)).toBe("es");
    await switchLanguage(page);
    expect(await getCulture(page)).toBe("nl");
  });

  test("resets, destroys and shows the banner", async () => {
    const { errors, page } = await open("/methods");

    await page.getByTestId("reset-banner").click();
    await page.waitForFunction(() => window.__calls.load === 2);
    expect(await page.locator(BANNER).count()).toBe(1);

    await page.getByTestId("destroy-banner").click();
    await page.waitForTimeout(100);
    expect(await page.locator(BANNER).count()).toBe(0);
    expect(await page.evaluate(() => window.Cookiebot)).toBeUndefined();

    // React may not crash on the script that is gone
    await switchLanguage(page);
    await navigate(page, "Methods");

    await page.getByTestId("destroy-banner").click();
    await page.getByTestId("show-banner").click();
    await page.waitForTimeout(400);
    expect(await page.locator(BANNER).count()).toBe(1);
    expect(await getCulture(page)).toBe("nl");
    expect(await page.locator(BANNER).getAttribute("data-cbid")).toBe(
      COOKIEBOT_ID,
    );
    expect(errors).toEqual([]);
  });

  test("renews consent", async () => {
    const { page } = await open("/methods");

    await page.getByTestId("renew").click();
    expect((await getCalls(page)).renew).toBe(1);
  });

  test("shows, destroys and shows the cookie declaration", async () => {
    const { errors, page } = await open("/methods");
    const declaration = page.getByTestId("declaration");
    const content = declaration.locator(".CookieDeclaration");

    await page.getByTestId("show-declaration").click();
    await content.waitFor();
    await page.getByTestId("show-declaration").click();
    expect(await declaration.locator("script").count()).toBe(1);

    await page.getByTestId("destroy-declaration").click();
    await content.waitFor({ state: "detached" });
    expect(await declaration.innerHTML()).toBe("");

    await page.getByTestId("show-declaration").click();
    await content.waitFor();
    expect(errors).toEqual([]);
  });

  test("shows the cookie declaration in the language of the app", async () => {
    const { errors, page } = await open("/declaration");
    const content = page.locator(".CookieDeclaration");

    await content.filter({ hasText: "en" }).waitFor();
    if (app === "Next.js") {
      await page.getByRole("link", { name: "nl page" }).click();
    } else {
      await switchLanguage(page);
    }
    await content.filter({ hasText: "nl" }).waitFor({ timeout: 3000 });
    expect(await content.count()).toBe(1);

    await navigate(page, "Home");
    await navigate(page, "Declaration");
    await content.filter({ hasText: "nl" }).waitFor({ timeout: 3000 });
    expect(errors).toEqual([]);
  });
});

describe.each(APPS)('culture="page" in %s', (app) => {
  const { getHtml, open } = setup(app, { TEST_CULTURE: "page" });

  test("starts in the language of the page, and follows it", async () => {
    const { errors, page } = await open("/declaration");
    const content = page.locator(".CookieDeclaration");

    // Before React starts
    expect(await page.evaluate(() => window.__firstCulture)).toBe("en");
    expect(await page.locator(DIALOG).textContent()).toBe("en");
    await content.filter({ hasText: "en" }).waitFor();

    if (app === "Next.js") {
      await page.getByRole("link", { name: "nl page" }).click();
    } else {
      await switchLanguage(page);
    }
    await content.filter({ hasText: "nl" }).waitFor({ timeout: 3000 });
    expect(await page.locator(DIALOG).textContent()).toBe("nl");
    expect(await getCulture(page)).toBe("nl");

    await navigate(page, "About");
    expect(await getCulture(page)).toBe("nl");
    expect(await getCalls(page)).toMatchObject({ load: 1 });
    expect(errors).toEqual([]);
  });

  test("doesn't send \"page\" to Cookiebot", async () => {
    expect(await getHtml()).not.toContain('data-culture="page"');
  });
});

describe.each(APPS)("without <ConsentBanner> in %s", (app) => {
  const { getHtml, open } = setup(app, { TEST_BANNER: "false" });

  test("doesn't show a banner", async () => {
    const { page } = await open();

    expect(await getHtml()).not.toContain("uc.js");
    expect(await page.locator(BANNER).count()).toBe(0);
  });
});
