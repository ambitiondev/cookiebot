import { fetch, setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

import {
  BANNER_SCRIPT,
  DECLARATION_SCRIPT,
  expectSingleBanner,
  openPage,
  TEST_COOKIEBOT_ID,
} from "./utils";

describe("composable", async () => {
  await setup({
    rootDir: fileURLToPath(
      new URL("./fixtures/no-auto-banner", import.meta.url),
    ),
    browser: true,
    nuxtConfig: { cookiebot: { cookiebotId: TEST_COOKIEBOT_ID } } as object,
  });

  async function openWithBanner(options?: { consented: boolean }) {
    const result = await openPage("/composable", options);
    await result.page.getByTestId("show-banner").click();
    await result.page.waitForFunction(() => window.__calls?.load === 1);
    return result;
  }

  test("destroys the cookie declaration and can render it again", async () => {
    const { page } = await openPage("/composable");
    const wrapper = page.getByTestId("declaration");
    const content = wrapper.getByTestId("declaration-content");

    await page.getByTestId("show-declaration").click();
    await content.waitFor();

    await page.getByTestId("destroy-declaration").click();
    await content.waitFor({ state: "detached" });
    expect(await wrapper.innerHTML()).toBe("");
    expect(await page.locator(DECLARATION_SCRIPT).count()).toBe(0);

    await page.getByTestId("show-declaration").click();
    await content.waitFor();
  });

  test("adds the cookie declaration once", async () => {
    const { page } = await openPage("/composable");

    await page.getByTestId("show-declaration").click();
    await page.getByTestId("declaration-content").waitFor();
    await page.getByTestId("show-declaration").click();
    await page.waitForTimeout(500);

    expect(await page.locator(DECLARATION_SCRIPT).count()).toBe(1);
  });

  test("shows the cookie declaration of the next page during a transition", async () => {
    const { page } = await openPage("/declaration/nl");
    const nextPage = page.getByTestId("page-en");

    await page.getByTestId("declaration-content").waitFor();
    await page.getByTestId("to-en").click();
    await page.getByTestId("page-nl").waitFor({ state: "detached" });

    await nextPage
      .getByTestId("declaration-content")
      .waitFor({ timeout: 3000 });
    expect(
      await page.locator(DECLARATION_SCRIPT).getAttribute("data-culture"),
    ).toBe("en");
  });

  test("rejects a cookie declaration without an element and recovers", async () => {
    const { page } = await openPage("/composable");

    await page.getByTestId("show-declaration-without-element").click();
    await page
      .getByTestId("error")
      .filter({ hasText: "missing properties: wrapper element" })
      .waitFor();
    expect(await page.locator(DECLARATION_SCRIPT).count()).toBe(0);

    await page.getByTestId("show-declaration").click();
    await page.getByTestId("declaration-content").waitFor();
  });

  test("destroys the consent banner", async () => {
    const { page } = await openWithBanner();

    await page.getByTestId("destroy-banner").click();
    await page.locator(BANNER_SCRIPT).waitFor({ state: "detached" });
    expect(await page.evaluate(() => window.Cookiebot)).toBeUndefined();
  });

  test("resets the consent banner by loading it again", async () => {
    const { page } = await openWithBanner();

    await page.getByTestId("reset-banner").click();
    await page.waitForFunction(() => window.__calls.load === 2, undefined, {
      timeout: 2000,
    });
    expect(await page.locator(BANNER_SCRIPT).count()).toBe(1);
    expect(await page.evaluate(() => typeof window.Cookiebot)).toBe("object");

    await page.getByTestId("destroy-banner").click();
    await page.locator(BANNER_SCRIPT).waitFor({ state: "detached" });
  });

  test("shows the consent banner again after destroying it", async () => {
    const { page } = await openWithBanner();

    await page.getByTestId("destroy-banner").click();
    await page.locator(BANNER_SCRIPT).waitFor({ state: "detached" });

    await page.getByTestId("show-banner").click();
    await page.waitForFunction(() => window.__calls.load === 2, undefined, {
      timeout: 2000,
    });
  });

  // https://github.com/ambitiondev/cookiebot/issues/9
  // https://github.com/ambitiondev/cookiebot/issues/21
  test("renders consentBanner() on the server without hydration errors", async () => {
    const response = await fetch("/banner");
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toMatch(/<script[^>]*cookiebot\.com\/uc\.js[^>]*data-cbid/);

    const { page, errors } = await openPage("/banner");
    await expectSingleBanner(page);
    expect(errors).toEqual([]);
  });

  test("follows the consent of the visitor", async () => {
    expect(await (await fetch("/consent")).text()).toContain("false false");

    const { page, errors, logs } = await openPage("/consent");
    const answer = async (statistics: boolean) => {
      await page.evaluate((statistics) => {
        window.Cookiebot = {
          hasResponse: true,
          consent: { necessary: true, statistics },
        } as typeof window.Cookiebot;
        window.dispatchEvent(new Event("CookiebotOnConsentReady"));
      }, statistics);
      await page
        .getByTestId("consent")
        .filter({ hasText: `true ${statistics}` })
        .waitFor({ timeout: 2000 });
    };

    await answer(true);
    await answer(false);
    expect(logs).toContain("Plugin starts analytics");
    expect(errors).toEqual([]);
  });

  test("renews consent", async () => {
    const { page } = await openWithBanner();

    await page.getByTestId("renew").click();
    await page.waitForFunction(() => window.__calls.renew === 1);
  });

  // https://github.com/ambitiondev/cookiebot/issues/5
  test("runs scripts again after navigation when consent is given", async () => {
    const { page } = await openWithBanner();
    const before = await page.evaluate(() => window.__calls.runScripts);

    await page.getByTestId("home").click();
    await page.getByTestId("banner-default").waitFor();
    await page.waitForFunction(
      (count) => window.__calls.runScripts > count,
      before,
      { timeout: 3000 },
    );
  });

  test("doesn't run scripts after navigation without consent", async () => {
    const { page } = await openWithBanner({ consented: false });

    await page.getByTestId("home").click();
    await page.getByTestId("banner-default").waitFor();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.__calls.runScripts)).toBe(0);
  });

  test("follows consent changes when navigating", async () => {
    const { page } = await openWithBanner({ consented: false });
    const runs = () => page.evaluate(() => window.__calls.runScripts);
    const setConsent = (consented: boolean) =>
      page.evaluate((value) => {
        window.Cookiebot!.consented = value;
      }, consented);

    await setConsent(true);
    expect(await runs()).toBe(0);
    await page.getByTestId("home").click();
    await page.waitForFunction(() => window.__calls.runScripts > 0, undefined, {
      timeout: 3000,
    });

    await setConsent(false);
    const before = await runs();
    await page.goBack();
    await page.getByTestId("renew").waitFor();
    await page.waitForTimeout(500);
    expect(await runs()).toBe(before);
  });
});
