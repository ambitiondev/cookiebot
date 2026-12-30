import { $fetch, setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

import {
  BANNER_SCRIPT,
  DECLARATION_SCRIPT,
  expectSingleBanner,
  openPage,
  TEST_COOKIEBOT_ID,
} from "./utils";

describe('culture: "page"', async () => {
  await setup({
    rootDir: fileURLToPath(
      new URL("./fixtures/no-auto-banner", import.meta.url),
    ),
    browser: true,
    nuxtConfig: {
      // The language of a page takes precedence over this one
      app: { head: { htmlAttrs: { lang: "en" } } },
      cookiebot: {
        autoConsentBanner: true,
        cookiebotId: TEST_COOKIEBOT_ID,
        culture: "page",
      },
    } as object,
  });

  test.each([
    { path: "/", culture: "en" },
    { path: "/page-culture", culture: "nl" },
  ])("has $culture in the server HTML of $path", async ({ path, culture }) => {
    const html = await $fetch<string>(path);
    const banner = html.match(/<script[^>]*cookiebot\.com\/uc\.js[^>]*>/)?.[0];

    expect(banner).toContain(`data-culture="${culture}"`);
  });

  test("follows the page with the banner and declaration", async () => {
    const { page, errors } = await openPage("/page-culture", {
      consented: false,
      open: true,
    });
    const banner = page.locator(BANNER_SCRIPT);
    const declaration = page.locator(DECLARATION_SCRIPT);

    await page.getByTestId("declaration-content").waitFor();
    expect(await declaration.getAttribute("data-culture")).toBe("nl");

    await page.getByTestId("de").click();
    await page.waitForTimeout(500);
    expect(await banner.getAttribute("data-culture")).toBe("de");
    expect(await declaration.getAttribute("data-culture")).toBe("de");
    expect(await declaration.count()).toBe(1);
    expect(await page.evaluate(() => window.__calls.show)).toBe(1);

    // This page has the language of the app
    await page.getByTestId("home").click();
    await page.waitForTimeout(500);
    expect(await banner.getAttribute("data-culture")).toBe("en");
    await expectSingleBanner(page);
    expect(errors).toEqual([]);
  });

  test("keeps the culture of a component until it follows the page again", async () => {
    const { page } = await openPage("/page-culture");
    const banner = page.locator(BANNER_SCRIPT);
    const click = async (testId: string) => {
      await page.getByTestId(testId).click();
      await page.waitForTimeout(500);
    };

    await click("own-culture");
    await click("follow-own");
    expect(await banner.getAttribute("data-culture")).toBe("es");
    await click("de");
    expect(await banner.getAttribute("data-culture")).toBe("es");
    await click("own-culture");
    expect(await banner.getAttribute("data-culture")).toBe("de");
    await expectSingleBanner(page);
  });
});
