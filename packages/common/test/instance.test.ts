import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  clearCookiebot,
  CONSENT_BANNER_URL,
  renewCookiebot,
  runCookiebotScripts,
  setBannerCulture,
} from "../src";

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

describe("setBannerCulture", () => {
  const show = vi.fn();
  const renew = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    document.head.innerHTML = `<script type="text/plain" src="${CONSENT_BANNER_URL}" data-culture="en"></script>`;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
    document.head.replaceChildren();
    document.body.replaceChildren();
  });

  const displayDialog = () => {
    window.dispatchEvent(new Event("CookiebotOnDialogDisplay"));
    vi.runAllTimers();
  };

  test("changes the culture on the banner script", () => {
    setBannerCulture("nl");

    expect(document.querySelector("script")?.dataset.culture).toBe("nl");
  });

  test.each([
    { state: "closed", visible: false, instance: {}, shown: 0, renewed: 0 },
    { state: "unanswered", visible: true, instance: {}, shown: 1, renewed: 0 },
    {
      state: "reopened after consent",
      visible: true,
      instance: { consented: true },
      shown: 0,
      renewed: 1,
    },
    {
      state: "reopened after a refusal",
      visible: true,
      instance: { declined: true },
      shown: 0,
      renewed: 1,
    },
  ])(
    "shows a banner that is $state $shown times and renews it $renewed times",
    ({ visible, instance, shown, renewed }) => {
      setCookiebot({ ...instance, show, renew });
      window.CookieConsentDialog = { visible };
      setBannerCulture("nl");
      // The culture is already set, so this one does nothing
      setBannerCulture("nl");

      expect(show).toHaveBeenCalledTimes(shown);
      expect(renew).toHaveBeenCalledTimes(renewed);
    },
  );

  test("shows the first banner again when it was still loading", () => {
    setCookiebot({ hasResponse: false, show, renew });
    window.CookieConsentDialog = { visible: false };
    setBannerCulture("nl");
    setBannerCulture("de");

    expect(show).not.toHaveBeenCalled();

    window.CookieConsentDialog = { visible: true };
    displayDialog();
    displayDialog();

    expect(show).toHaveBeenCalledTimes(1);
  });

  test("doesn't wait for a banner that was closed without an answer", () => {
    document.body.innerHTML = '<div id="CybotCookiebotDialog"></div>';
    setCookiebot({ hasResponse: false, show, renew });
    window.CookieConsentDialog = { visible: false };
    setBannerCulture("nl");

    window.CookieConsentDialog = { visible: true };
    displayDialog();

    expect(show).not.toHaveBeenCalled();
  });

  test("does nothing without a banner", () => {
    document.head.replaceChildren();
    setCookiebot({ show, renew });
    window.CookieConsentDialog = { visible: true };
    setBannerCulture("nl");

    expect(show).not.toHaveBeenCalled();
  });

  test("works when Cookiebot isn't available yet", () => {
    expect(() => setBannerCulture("nl")).not.toThrow();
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
