import { setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

import {
  BANNER_SCRIPT,
  expectSingleBanner,
  openPage,
  switchLocale,
} from "./utils";

describe("i18n listed after Cookiebot", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("./fixtures/i18n", import.meta.url)),
    browser: true,
  });

  test.each([
    { path: "/", locale: "en" },
    { path: "/nl", locale: "nl" },
  ])("uses locale $locale as culture on $path", async ({ path, locale }) => {
    const { page } = await openPage(path);

    expect(await page.getByTestId("locale").textContent()).toBe(locale);
    expect(
      await page.locator(BANNER_SCRIPT).getAttribute("data-culture"),
    ).toBe(locale);
  });

  test("follows the locale and keeps it on the next page", async () => {
    const { page, errors } = await openPage("/");
    const script = page.locator(BANNER_SCRIPT);

    await switchLocale(page, "nl");
    expect(await script.getAttribute("data-culture")).toBe("nl");

    await page.getByTestId("other").click();
    await page.getByTestId("other-page").waitFor();
    await expectSingleBanner(page);
    expect(await script.getAttribute("data-culture")).toBe("nl");

    await switchLocale(page, "en");
    expect(await script.getAttribute("data-culture")).toBe("en");

    await expectSingleBanner(page);
    expect(errors).toEqual([]);
  });

  test.each([
    { state: "closed", consented: true, open: false, show: 0, renew: 0 },
    { state: "unanswered", consented: false, open: true, show: 1, renew: 0 },
    { state: "reopened", consented: true, open: true, show: 0, renew: 1 },
  ])(
    "only shows the banner again if it's open: $state",
    async ({ consented, open, show, renew }) => {
      const { page } = await openPage("/", { consented, open });

      await switchLocale(page, "nl");
      await page.waitForTimeout(500);

      expect(await page.evaluate(() => window.__calls)).toMatchObject({
        load: 1,
        show,
        renew,
      });
    },
  );
});
