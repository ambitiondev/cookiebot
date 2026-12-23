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

describe("module options", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("./fixtures/basic", import.meta.url)),
    browser: true,
    nuxtConfig: {
      app: { head: { script: [{ src: "/tracker.js", defer: true }] } },
      cookiebot: { cookiebotId: TEST_COOKIEBOT_ID },
    } as object,
  });

  test("passes the ID and all options to the consent banner script", async () => {
    const { page } = await openPage("/");
    const script = page.locator(BANNER_SCRIPT);

    expect(await script.count()).toBe(1);
    expect(await script.getAttribute("data-cbid")).toBe(TEST_COOKIEBOT_ID);
    expect(await script.getAttribute("data-type")).toBe("optinout");
    expect(await script.getAttribute("data-level")).toBe("strict");
    expect(await script.getAttribute("data-culture")).toBe("nl-NL");
    expect(await script.getAttribute("data-blockingmode")).toBe("auto");
    expect(await script.getAttribute("data-consentmode")).toBe("disabled");
  });

  test("loads the automatic banner once", async () => {
    const { page } = await openPage("/");

    await expectSingleBanner(page);
  });

  test("loads the banner once when consentBanner() is called as well", async () => {
    const { page } = await openPage("/consent-banner");

    await expectSingleBanner(page);
  });

  // https://github.com/ambitiondev/cookiebot/issues/17
  test("puts the banner script before other scripts in the server HTML", async () => {
    const html = await $fetch<string>("/");
    const banner = html.match(/<script[^>]*cookiebot\.com\/uc\.js[^>]*>/);

    expect(banner?.[0]).toContain('fetchpriority="high"');
    expect(html.indexOf("/tracker.js")).toBeGreaterThan(banner?.index ?? -1);
  });

  test("doesn't preload the banner script with mismatching CORS settings", async () => {
    const html = await $fetch<string>("/");

    expect(html).not.toMatch(/<link[^>]*cookiebot\.com[^>]*>/);
  });

  test("renders the cookie declaration with all options and logs nothing", async () => {
    const { page, logs } = await openPage("/");
    const wrapper = page.getByTestId("cookie-declaration");
    const script = wrapper.locator(DECLARATION_SCRIPT);

    await wrapper.getByTestId("declaration-content").waitFor();

    expect(await script.count()).toBe(1);
    expect(await script.getAttribute("data-type")).toBe("optinout");
    expect(await script.getAttribute("data-level")).toBe("strict");
    expect(await script.getAttribute("data-culture")).toBe("nl-NL");
    expect(await script.getAttribute("data-blockingmode")).toBe("auto");
    expect(await script.getAttribute("data-consentmode")).toBe("disabled");
    expect(logs).toEqual([]);
  });
});
