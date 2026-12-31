import { afterEach, beforeEach, expect, test, vi } from "vitest";

// The options are read once, so every test needs a fresh copy
async function getOptions() {
  const { getHtmlBannerOptions } = await import("../src");

  return getHtmlBannerOptions;
}

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.head.innerHTML = "";
});

test("reads the options of the banner in the HTML and keeps them", async () => {
  document.head.innerHTML =
    '<script id="AppCookiebotConsentBanner" data-cookiebot-html data-cbid="html-id" data-culture="nl" data-blockingmode="auto" data-consentmode="true"></script>';

  const getHtmlBannerOptions = await getOptions();
  const options = {
    blockingMode: "auto",
    consentmode: true,
    cookiebotId: "html-id",
    culture: "nl",
  };

  expect(getHtmlBannerOptions()).toMatchObject(options);
  document.head.innerHTML = "";
  expect(getHtmlBannerOptions()).toMatchObject(options);
});

test("remembers that the banner follows the page", async () => {
  document.head.innerHTML =
    '<script id="AppCookiebotConsentBanner" data-cookiebot-html data-culture="nl" data-page-culture="true"></script>';

  expect((await getOptions())()?.culture).toBe("page");
});

test("keeps a disabled consent mode", async () => {
  document.head.innerHTML =
    '<script id="AppCookiebotConsentBanner" data-cookiebot-html data-consentmode="disabled"></script>';

  expect((await getOptions())()?.consentmode).toBe("disabled");
});

test("ignores a banner that was added later", async () => {
  document.head.innerHTML =
    '<script id="AppCookiebotConsentBanner" data-cbid="other-id"></script>';

  expect((await getOptions())()).toBeUndefined();
});

test("has no options on the server", async () => {
  vi.stubGlobal("document", undefined);

  expect((await getOptions())()).toBeUndefined();
});
