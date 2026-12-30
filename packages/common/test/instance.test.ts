import { afterEach, describe, expect, test, vi } from "vitest";

import { clearCookiebot, renewCookiebot, runCookiebotScripts } from "../src";

const setCookiebot = (instance: object) => {
  window.Cookiebot = instance as typeof window.Cookiebot;
};

afterEach(clearCookiebot);

describe("runCookiebotScripts", () => {
  test.each([
    { consented: true, calls: 1 },
    { consented: false, calls: 0 },
  ])(
    "runs $calls times when consented is $consented",
    ({ consented, calls }) => {
      const runScripts = vi.fn();

      setCookiebot({ consented, runScripts });
      runCookiebotScripts();

      expect(runScripts).toHaveBeenCalledTimes(calls);
    },
  );

  test("does nothing when Cookiebot isn't available", () => {
    expect(runCookiebotScripts).not.toThrow();
    setCookiebot({ consented: true });
    expect(runCookiebotScripts).not.toThrow();
  });
});

describe("renewCookiebot", () => {
  test("renews consent", () => {
    const renew = vi.fn();

    setCookiebot({ renew });

    expect(renewCookiebot()).toBe(true);
    expect(renew).toHaveBeenCalledTimes(1);
  });

  test("returns false when Cookiebot isn't available", () => {
    expect(renewCookiebot()).toBe(false);
  });
});

test("clearCookiebot removes everything from the window", () => {
  setCookiebot({});
  window.CookieConsent = {};
  window.CookieConsentDialog = {};

  clearCookiebot();

  expect(window.Cookiebot).toBeUndefined();
  expect(window.CookieConsent).toBeUndefined();
  expect(window.CookieConsentDialog).toBeUndefined();
});
