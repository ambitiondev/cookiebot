import { createPage, setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test, vi } from "vitest";

import { BANNER_SCRIPT, openPage, TEST_COOKIEBOT_ID } from "./utils";

describe("runtime config", async () => {
  vi.stubEnv("NUXT_PUBLIC_COOKIEBOT_ID", TEST_COOKIEBOT_ID);

  await setup({
    rootDir: fileURLToPath(
      new URL("./fixtures/runtime-config", import.meta.url),
    ),
    browser: true,
  });

  test("shows the consent banner by default", async () => {
    const page = await createPage("/");
    await page.waitForSelector("#__nuxt", { timeout: 5000 });

    await page.waitForSelector(
      'script[src*="consent.cookiebot.com/uc.js"][data-cbid]',
      { timeout: 10000, state: "attached" },
    );

    const hasCookiebotScriptWithCbid = await page.evaluate(
      () =>
        !!document.querySelector(
          'script[src*="consent.cookiebot.com/uc.js"][data-cbid]',
        ),
    );
    expect(hasCookiebotScriptWithCbid).toBe(true);
  });

  test("uses the ID from NUXT_PUBLIC_COOKIEBOT_ID", async () => {
    const { page } = await openPage("/");

    expect(await page.locator(BANNER_SCRIPT).getAttribute("data-cbid")).toBe(
      TEST_COOKIEBOT_ID,
    );
  });
});
