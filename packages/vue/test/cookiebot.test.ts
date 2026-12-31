// @vitest-environment jsdom

import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { defineComponent, ref } from "vue";

import { cookieBot, useCookiebot } from "../src";

// Only what Vue adds. The banner and declaration are tested in the common package.
const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
const getBanner = () => document.getElementById("AppCookiebotConsentBanner");

/** Mount a component that uses Cookiebot, and return the composable */
function setup(plugins: unknown[] = [[cookieBot, { cookiebotId: "test-id" }]]) {
  let cookiebot!: ReturnType<typeof useCookiebot>;

  mount(
    defineComponent({
      setup() {
        cookiebot = useCookiebot();
      },
      template: "<div />",
    }),
    { global: { plugins: plugins as [] } },
  );

  return cookiebot;
}

beforeEach(() => {
  warn.mockClear();
});

afterEach(() => {
  document.head.innerHTML = "";
  window.Cookiebot = undefined;
});

describe("banner", () => {
  test("is added with the options, and can be destroyed", async () => {
    const { consentBanner, destroyConsentBanner } = setup([
      [cookieBot, { cookiebotId: "test-id", level: "strict", nonce: "abc" }],
    ]);

    await consentBanner();
    expect(getBanner()?.dataset).toMatchObject({
      cbid: "test-id",
      level: "strict",
    });
    expect(getBanner()?.getAttribute("nonce")).toBe("abc");

    await destroyConsentBanner();
    expect(getBanner()).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  test("of the Vite plugin is used, until it's reset", async () => {
    const script = document.createElement("script");

    script.id = "AppCookiebotConsentBanner";
    script.setAttribute("data-cookiebot-html", "");
    document.head.prepend(script);

    const { consentBanner, resetConsentBanner } = setup();

    await consentBanner();
    expect(document.scripts).toHaveLength(1);
    expect(getBanner()).toBe(script);

    await resetConsentBanner();
    expect(document.scripts).toHaveLength(1);
    expect(getBanner()).not.toBe(script);
    expect(warn).not.toHaveBeenCalled();
  });
});

test("the declaration accepts an element and a ref", async () => {
  const { cookieDeclaration, destroyCookieDeclaration } = setup();
  const element = document.createElement("div");

  for (const target of [element, ref(element)]) {
    await cookieDeclaration(target);
    expect(element.querySelector("script")?.src).toBe(
      "https://consent.cookiebot.com/test-id/cd.js",
    );
    await destroyCookieDeclaration(target);
    expect(element.innerHTML).toBe("");
  }
});

test("renews consent", () => {
  const renew = vi.fn();

  window.Cookiebot = { renew } as unknown as typeof window.Cookiebot;
  setup().renew();
  expect(renew).toHaveBeenCalledTimes(1);
});

test("warns without any options", () => {
  setup([cookieBot]);
  expect(warn.mock.calls[0][0]).toContain("No settings have been found");
});
