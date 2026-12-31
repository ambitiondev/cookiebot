import { setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

import {
  BANNER_SCRIPT,
  expectSingleBanner,
  openPage,
  switchLocale,
} from "./utils";

describe("i18n with a banner from the composable", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("./fixtures/i18n", import.meta.url)),
    browser: true,
    nuxtConfig: { cookiebot: { autoConsentBanner: false } } as object,
  });

  test("follows the locale, also after the page that added it is gone", async () => {
    const { page, errors } = await openPage("/manual");
    const script = page.locator(BANNER_SCRIPT);

    await page.getByTestId("other").click();
    await page.getByTestId("other-page").waitFor();

    for (const locale of ["nl", "en"]) {
      await switchLocale(page, locale);
      expect(await script.getAttribute("data-culture")).toBe(locale);
    }

    await expectSingleBanner(page);
    expect(errors).toEqual([]);
  });

  test("still follows the locale after a reset", async () => {
    const { page } = await openPage("/manual");
    const script = page.locator(BANNER_SCRIPT);

    await switchLocale(page, "nl");
    await page.getByTestId("reset").click();
    await page.waitForFunction(() => window.__calls.load === 2);
    await page.waitForTimeout(500);

    expect(await script.count()).toBe(1);
    expect(await script.getAttribute("data-culture")).toBe("nl");

    await switchLocale(page, "en");
    expect(await script.count()).toBe(1);
    expect(await script.getAttribute("data-culture")).toBe("en");
  });

  test("keeps a culture that was set in the composable", async () => {
    const { page } = await openPage("/manual-culture", { open: true });

    await switchLocale(page, "nl");

    expect(
      await page.locator(BANNER_SCRIPT).getAttribute("data-culture"),
    ).toBe("de");
    expect(await page.evaluate(() => window.__calls)).toMatchObject({
      load: 1,
      show: 0,
      renew: 0,
    });
  });

  test("gives a banner that's already there the culture of the composable", async () => {
    const { page } = await openPage("/manual");
    const script = page.locator(BANNER_SCRIPT);

    expect(await script.getAttribute("data-culture")).toBe("en");
    await page.getByTestId("manual-culture").click();
    await page.waitForURL("**/manual-culture");
    await page.waitForTimeout(500);
    expect(await script.getAttribute("data-culture")).toBe("de");

    // Another page without its own culture leaves the banner alone
    await page.getByTestId("other").click();
    await page.getByTestId("other-page").waitFor();
    await switchLocale(page, "nl");
    expect(await script.getAttribute("data-culture")).toBe("de");
    await expectSingleBanner(page);
  });

  test("follows the ref of the last page instead of the locale", async () => {
    const { page } = await openPage("/manual");
    const script = page.locator(BANNER_SCRIPT);
    const change = async () => {
      await page.getByTestId("change").click();
      await page.waitForTimeout(500);
    };

    await page.getByTestId("manual-ref").click();
    await page.getByTestId("change").waitFor();
    await page.waitForTimeout(500);
    expect(await script.getAttribute("data-culture")).toBe("de");

    await change();
    expect(await script.getAttribute("data-culture")).toBe("fr");

    // Has the same page for the other locale, which starts with its own ref
    await switchLocale(page, "nl");
    expect(await script.getAttribute("data-culture")).toBe("de");

    await change();
    expect(await script.getAttribute("data-culture")).toBe("fr");
    await expectSingleBanner(page);
  });
});
