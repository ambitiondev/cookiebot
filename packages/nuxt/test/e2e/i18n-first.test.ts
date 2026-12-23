import { setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test, vi } from "vitest";

import { BANNER_SCRIPT, openPage } from "./utils";

describe("i18n listed before Cookiebot", async () => {
  vi.stubEnv("TEST_I18N_FIRST", "true");

  await setup({
    rootDir: fileURLToPath(new URL("./fixtures/i18n", import.meta.url)),
    browser: true,
  });

  // Known bug: in this module order the Cookiebot plugin runs before the i18n
  // plugin, so there is no locale to read yet. Remove `.fails` once it's fixed.
  test.fails.each([
    { path: "/", locale: "en" },
    { path: "/nl", locale: "nl" },
  ])("uses locale $locale as culture on $path", async ({ path, locale }) => {
    const { page } = await openPage(path);

    expect(await page.getByTestId("locale").textContent()).toBe(locale);
    expect(
      await page.locator(BANNER_SCRIPT).getAttribute("data-culture"),
    ).toBe(locale);
  });
});
