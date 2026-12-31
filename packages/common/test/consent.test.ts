import { beforeEach, describe, expect, test, vi } from "vitest";

type Consent = typeof import("../src/consent");

const necessaryOnly = {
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
    consent: { ...necessaryOnly, method: null, stamp: "0" },
    ...state,
  } as typeof window.Cookiebot;
};
const accepted = {
  hasResponse: true,
  consented: true,
  consent: {
    ...necessaryOnly,
    statistics: true,
    method: "explicit",
    stamp: "abc",
  },
};

beforeEach(async () => {
  window.Cookiebot = undefined;
  vi.resetModules();
  consent = await import("../src/consent");
});

describe("getConsent", () => {
  test("allows only necessary cookies until there is an answer", () => {
    expect(consent.getConsent()).toBe(consent.CONSENT);
    setCookiebot({});
    expect(consent.getConsent()).toBe(consent.CONSENT);
  });

  test("returns the answer, and the same object until it changes", () => {
    setCookiebot(accepted);

    const answer = consent.getConsent();

    expect(answer).toEqual({
      ...necessaryOnly,
      statistics: true,
      hasResponse: true,
    });
    setCookiebot(accepted);
    expect(consent.getConsent()).toBe(answer);

    setCookiebot({ hasResponse: true, declined: true });
    expect(consent.getConsent()).toEqual({
      ...necessaryOnly,
      hasResponse: true,
    });
  });

  test.each([
    { ...accepted, hasResponse: false },
    { hasResponse: false, declined: true },
  ])("knows the answer when the banner is open again", (state) => {
    setCookiebot(state);
    expect(consent.getConsent().hasResponse).toBe(true);
  });

  test("keeps the answer after destroying the banner, until Cookiebot asks again", () => {
    setCookiebot(accepted);

    const answer = consent.getConsent();

    window.Cookiebot = undefined;
    expect(consent.getConsent()).toBe(answer);
    setCookiebot({});
    expect(consent.getConsent()).toEqual(consent.CONSENT);
  });
});

test.each(["CookiebotOnConsentReady", "CookiebotOnDialogDisplay"])(
  "watchConsent calls the function on %s until it's stopped",
  (name) => {
    const callback = vi.fn();
    const stop = consent.watchConsent(callback);

    window.dispatchEvent(new Event(name));
    expect(callback).toHaveBeenCalledTimes(1);

    stop();
    window.dispatchEvent(new Event(name));
    expect(callback).toHaveBeenCalledTimes(1);
  },
);
