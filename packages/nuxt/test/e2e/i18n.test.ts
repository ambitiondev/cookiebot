import { setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

import { BANNER_SCRIPT, openPage } from "./utils";

describe("i18n", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("./fixtures/i18n", import.meta.url)),
    browser: true,
  });

  // Known bug: the Cookiebot plugin runs before the i18n plugin, so there is no
  // locale to read yet. Remove `.fails` once the plugin order is fixed.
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
