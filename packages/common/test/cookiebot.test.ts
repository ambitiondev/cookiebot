import { afterEach, describe, expect, test, vi } from "vitest";

import { createCookiebot, type ICookiebotScriptOptions } from "../src";

const getBanner = () => document.getElementById("AppCookiebotConsentBanner");

function setup(options: ICookiebotScriptOptions = { cookiebotId: "test-id" }) {
  const warn = vi.fn();

  return { ...createCookiebot({ getOptions: () => options, warn }), options, warn };
}

afterEach(() => {
  document.head.innerHTML = "";
  window.Cookiebot = undefined;
});

describe("banner", () => {
  test("is the first script and runs before later ones", () => {
    document.head.append(document.createElement("script"));

    const { addBanner, warn } = setup();

    addBanner();

    expect(document.head.firstElementChild).toBe(getBanner());
    expect(getBanner()).toMatchObject({ async: false });
    expect(getBanner()?.dataset.cbid).toBe("test-id");
    expect(warn).not.toHaveBeenCalled();
  });

  test("uses the options of the moment it's added", () => {
    const { addBanner, options, removeBanner } = setup();

    addBanner();
    removeBanner();
    options.culture = "nl";
    addBanner();

    expect(getBanner()?.dataset.culture).toBe("nl");
  });

  test("warns when it's already there", () => {
    const { addBanner, warn } = setup();

    addBanner();
    addBanner();

    expect(document.scripts).toHaveLength(1);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("Consent banner already initialized"),
    );
  });

  test("uses the one in the HTML without a warning", () => {
    document.head.innerHTML =
      '<script id="AppCookiebotConsentBanner" data-cookiebot-html data-cbid="html-id"></script>';

    const { addBanner, warn } = setup();

    addBanner();

    expect(document.scripts).toHaveLength(1);
    expect(warn).not.toHaveBeenCalled();
  });

  test("keeps the options of the one in the HTML after a reset", async () => {
    vi.resetModules();
    document.head.innerHTML =
      '<script id="AppCookiebotConsentBanner" data-cookiebot-html data-cbid="html-id" nonce="abc"></script>';

    const common = await import("../src");
    const { addBanner, removeBanner } = common.createCookiebot({
      getOptions: () => common.getHtmlBannerOptions() ?? {},
      warn: vi.fn(),
    });

    removeBanner();
    addBanner();
    expect(getBanner()?.dataset.cbid).toBe("html-id");
    expect(getBanner()?.nonce).toBe("abc");
  });

  test.each([{}, { cookiebotId: "" }])("warns without an ID", (options) => {
    const { addBanner, warn } = setup(options);

    addBanner();
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("No Cookiebot ID found"),
    );
  });

  test("is removed together with Cookiebot", () => {
    const { addBanner, removeBanner } = setup();

    addBanner();
    window.Cookiebot = {} as typeof window.Cookiebot;
    removeBanner();

    expect(getBanner()).toBeNull();
    expect(window.Cookiebot).toBeUndefined();
  });
});

describe("cookie declaration", () => {
  test("is added once and can be removed", () => {
    const element = document.createElement("div");
    const { addDeclaration, removeDeclaration, warn } = setup({
      cookiebotId: "test-id",
      nonce: "abc",
    });

    addDeclaration(element);
    expect(element.querySelector("script")?.nonce).toBe("abc");
    expect(element.querySelector("script")?.src).toContain("/test-id/cd.js");
    expect(warn).not.toHaveBeenCalled();

    addDeclaration(element);
    expect(element.children).toHaveLength(1);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("Consent page already initialized"),
    );

    removeDeclaration(element);
    expect(element.innerHTML).toBe("");
  });

  test("needs an element and an ID", () => {
    const { addDeclaration, removeDeclaration, warn } = setup({});

    addDeclaration(null);
    expect(warn).toHaveBeenLastCalledWith(
      expect.stringContaining("to inject cookie declaration script"),
    );
    removeDeclaration(null);
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining("Aborting"));
    addDeclaration(document.createElement("div"));
    expect(warn).toHaveBeenLastCalledWith(
      expect.stringContaining("No Cookiebot ID found"),
    );
  });
});

test("renews consent, or warns when Cookiebot isn't available", () => {
  const { renew, warn } = setup();

  renew();
  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining("Not able to renew consent"),
  );

  const renewConsent = vi.fn();

  window.Cookiebot = { renew: renewConsent } as unknown as typeof window.Cookiebot;
  renew();
  expect(renewConsent).toHaveBeenCalledOnce();
  expect(warn).toHaveBeenCalledOnce();
});
