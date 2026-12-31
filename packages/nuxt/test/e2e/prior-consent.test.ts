import { setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

import {
  getCookies,
  getRanScripts,
  openTrackedPage,
  TRACKERS,
} from "./prior-consent-utils";
import { TEST_COOKIEBOT_ID } from "./utils";

describe("prior consent with automatic blocking", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("./fixtures/prior-consent", import.meta.url)),
    browser: true,
    nuxtConfig: { cookiebot: { cookiebotId: TEST_COOKIEBOT_ID } } as object,
  });

  test("only runs Cookiebot before the visitor answers", async () => {
    const page = await openTrackedPage("/");

    expect(await getRanScripts(page)).toEqual(["cookiebot"]);
    expect(await getCookies(page)).toEqual([]);
  });

  test("keeps the Nuxt app working before the visitor answers", async () => {
    const page = await openTrackedPage("/");
    const button = page.getByTestId("count");

    await page.waitForFunction(
      () => window.useNuxtApp?.().isHydrating === false,
      undefined,
      { timeout: 3000 },
    );
    await button.click();
    expect(await button.textContent()).toBe("1");

    await page.getByTestId("to-about").click();
    await page.getByRole("heading", { name: "About" }).waitFor();
    expect(await getRanScripts(page)).toEqual(["cookiebot"]);
  });

  test("runs the other scripts once after consent", async () => {
    const page = await openTrackedPage("/");

    await page.evaluate(() => window.__answer(true));
    expect((await getRanScripts(page)).toSorted()).toEqual(
      ["cookiebot", ...TRACKERS].toSorted(),
    );

    await page.getByTestId("to-about").click();
    await page.getByRole("heading", { name: "About" }).waitFor();
    expect((await getRanScripts(page)).toSorted()).toEqual(
      ["about", "about-marked", "cookiebot", ...TRACKERS].toSorted(),
    );
  });

  test("runs a script that appears without a page change", async () => {
    const page = await openTrackedPage("/about");

    await page.evaluate(() => window.__answer(true));
    await page.getByRole("button", { name: "Show map" }).click();
    expect(
      (await getRanScripts(page)).filter((name) => name === "map"),
    ).toHaveLength(1);
  });

  test("keeps the other scripts blocked after declining", async () => {
    const page = await openTrackedPage("/");

    await page.evaluate(() => window.__answer(false));
    await page.getByTestId("to-about").click();
    await page.getByRole("heading", { name: "About" }).waitFor();

    expect(await getRanScripts(page)).toEqual(["cookiebot"]);
    expect(await getCookies(page)).toEqual([]);
  });

  test("runs every script once for a returning visitor", async () => {
    const page = await openTrackedPage("/", { returning: true });

    expect((await getRanScripts(page)).toSorted()).toEqual(
      ["cookiebot", ...TRACKERS].toSorted(),
    );

    await page.getByTestId("to-about").click();
    await page.getByRole("heading", { name: "About" }).waitFor();
    expect((await getRanScripts(page)).toSorted()).toEqual(
      ["about", "about-marked", "cookiebot", ...TRACKERS].toSorted(),
    );
  });
});
