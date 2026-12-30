// @vitest-environment jsdom

import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { defineComponent, h, ref } from "vue";

import { cookiebot } from "../src/vite";

const options = {
  cookiebotId: "vite-id",
  blockingMode: "auto",
  consentmode: true,
  culture: "nl",
  level: "strict",
  type: "optin",
} as const;

type Composable = ReturnType<typeof import("../src").useCookiebot>;

// The options are read once, so every test needs a fresh copy of the package
async function loadPackage() {
  vi.resetModules();
  return import("../src");
}

async function mountApp(global = {}, settings = {}) {
  const { useCookiebot } = await loadPackage();
  let composable!: Composable;
  const wrapper = ref<HTMLElement | null>(null);

  mount(
    defineComponent({
      setup() {
        composable = useCookiebot(settings);
        return () => h("div", { ref: wrapper });
      },
    }),
    { attachTo: document.body, global },
  );

  return { ...composable, wrapper };
}

describe("options from the Vite plugin", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

  beforeEach(() => {
    warn.mockClear();

    // Add the tag in the same way as Vite does
    const [{ attrs }] = cookiebot(options).transformIndexHtml.handler(
      "",
      {},
    ).tags;
    const script = document.createElement("script");

    for (const [name, value] of Object.entries(attrs)) {
      if (name !== "src") script.setAttribute(name, value === true ? "" : String(value));
    }
    document.head.prepend(script);
  });

  afterEach(() => {
    document.head.innerHTML = "";
    document.body.innerHTML = "";
    window.Cookiebot = undefined;
  });

  test("shows the cookie declaration without app.use()", async () => {
    const { cookieDeclaration, wrapper } = await mountApp();

    await cookieDeclaration(wrapper);

    const script = wrapper.value?.querySelector("script");

    expect(script?.src).toBe("https://consent.cookiebot.com/vite-id/cd.js");
    expect(script?.dataset).toMatchObject({
      blockingmode: "auto",
      consentmode: "true",
      culture: "nl",
      level: "strict",
      type: "optin",
    });
    expect(warn).not.toHaveBeenCalled();
  });

  test("keeps the options after the banner is reset or destroyed", async () => {
    const { destroyConsentBanner, resetConsentBanner, consentBanner } =
      await mountApp();
    const getBanner = () =>
      document.getElementById("AppCookiebotConsentBanner")?.dataset;

    window.Cookiebot = {} as typeof window.Cookiebot;
    await resetConsentBanner();
    // Cookiebot warns that it's included twice if the old one is still there
    expect(window.Cookiebot).toBeUndefined();
    expect(getBanner()).toMatchObject({
      cbid: "vite-id",
      blockingmode: "auto",
      culture: "nl",
    });

    await destroyConsentBanner();
    await consentBanner();
    expect(getBanner()?.cbid).toBe("vite-id");
    expect(warn).not.toHaveBeenCalled();
  });

  test("lets the composable override options", async () => {
    const { cookieDeclaration, wrapper } = await mountApp(
      {},
      { culture: "en" },
    );

    await cookieDeclaration(wrapper);

    expect(wrapper.value?.querySelector("script")?.dataset).toMatchObject({
      blockingmode: "auto",
      culture: "en",
    });
  });

  test("keeps an option when the composable passes undefined", async () => {
    const { cookieDeclaration, wrapper } = await mountApp(
      {},
      { culture: undefined },
    );

    await cookieDeclaration(wrapper);

    expect(wrapper.value?.querySelector("script")?.dataset.culture).toBe("nl");
  });

  test("runs scripts after navigation once, also with several components", async () => {
    const { useCookiebot } = await loadPackage();
    const runScripts = vi.fn();
    const afterNavigation = vi.fn();
    const Child = defineComponent({
      setup() {
        useCookiebot();
        return () => h("i");
      },
    });

    window.Cookiebot = {
      consented: true,
      runScripts,
    } as unknown as typeof window.Cookiebot;
    mount(
      defineComponent({ render: () => [h(Child), h(Child)] }),
      {
        global: {
          config: {
            globalProperties: {
              $router: { afterEach: afterNavigation } as never,
            },
          },
        },
      },
    );

    await vi.waitFor(() => expect(afterNavigation).toHaveBeenCalled());
    expect(afterNavigation).toHaveBeenCalledTimes(1);

    afterNavigation.mock.calls[0]?.[0]();
    await vi.waitFor(() => expect(runScripts).toHaveBeenCalledTimes(1));
  });

  test("still accepts options from app.use()", async () => {
    vi.resetModules();
    const { cookieBot, useCookiebot } = await import("../src");
    let composable!: Composable;
    const wrapper = ref<HTMLElement | null>(null);

    mount(
      defineComponent({
        setup() {
          composable = useCookiebot();
          return () => h("div", { ref: wrapper });
        },
      }),
      { global: { plugins: [[cookieBot, { cookiebotId: "app-id" }]] } },
    );
    await composable.cookieDeclaration(wrapper);

    expect(wrapper.value?.querySelector("script")?.src).toContain("/app-id/");
  });
});
