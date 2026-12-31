import { beforeEach, describe, expect, test, vi } from "vitest";

type Consent = typeof import("../src/consent");

const none = {
  necessary: true,
  preferences: false,
  statistics: false,
  marketing: false,
};
let consent: Consent;

/** Set the state of Cookiebot, which has the same consent as the visitor */
const setCookiebot = (state: object) => {
  window.Cookiebot = {
    hasResponse: false,
    consented: false,
    declined: false,
    consent: { ...none, method: null, stamp: "0" },
    ...state,
  } as typeof window.Cookiebot;
};
const accepted = {
  hasResponse: true,
  consented: true,
  consent: { ...none, statistics: true, method: "explicit", stamp: "abc" },
};

beforeEach(async () => {
  window.Cookiebot = undefined;
  vi.resetModules();
  consent = await import("../src/consent");
});

describe("getConsent", () => {
  test("allows nothing without Cookiebot or an answer", () => {
    expect(consent.getConsent()).toBe(consent.NO_CONSENT);
    setCookiebot({});
    expect(consent.getConsent()).toBe(consent.NO_CONSENT);
  });

  test("returns the answer, and the same object until it changes", () => {
    setCookiebot(accepted);

    const answer = consent.getConsent();

    expect(answer).toEqual({ ...none, statistics: true, hasResponse: true });
    setCookiebot(accepted);
    expect(consent.getConsent()).toBe(answer);

    setCookiebot({ hasResponse: true, declined: true });
    expect(consent.getConsent()).toEqual({ ...none, hasResponse: true });
  });

  test.each([
    { ...accepted, hasResponse: false },
    { hasResponse: false, declined: true },
  ])("knows the answer when the banner is open again", (state) => {
    setCookiebot(state);
    expect(consent.getConsent().hasResponse).toBe(true);
  });

  test("keeps the answer while Cookiebot loads again", () => {
    setCookiebot(accepted);

    const answer = consent.getConsent();

    window.Cookiebot = undefined;
    expect(consent.getConsent()).toBe(answer);
    setCookiebot({});
    expect(consent.getConsent()).toBe(answer);
  });
});

test("watchConsent calls the function until it's stopped", () => {
  const callback = vi.fn();
  const stop = consent.watchConsent(callback);

  window.dispatchEvent(new Event("CookiebotOnConsentReady"));
  expect(callback).toHaveBeenCalledTimes(1);

  stop();
  window.dispatchEvent(new Event("CookiebotOnConsentReady"));
  expect(callback).toHaveBeenCalledTimes(1);
});
