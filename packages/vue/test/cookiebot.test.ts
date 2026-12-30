// @vitest-environment jsdom

// Vendor
import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { defineComponent, ref } from "vue";

// Local
import { cookieBot, useCookiebot } from "../src";

const CookiebotComponent = defineComponent({
  template: '<div ref="cdElement"></div>',
  name: "CookiebotComponent",
  expose: [
    "consentBanner",
    "cookieDeclaration",
    "cdElement",
    "destroyConsentBanner",
    "destroyCookieDeclaration",
    "destroyCookieDeclarationRaw",
    "resetConsentBanner",
    "renew",
  ],
  global: {
    plugins: [
      [
        cookieBot,
        {
          cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
        },
      ],
    ],
  },
  setup() {
    const cdElement = ref<HTMLDivElement | null>(null);

    const {
      destroyConsentBanner,
      destroyCookieDeclaration,
      consentBanner,
      cookieDeclaration,
      resetConsentBanner,
      destroyCookieDeclaration: destroyCookieDeclarationRaw,
      renew,
    } = useCookiebot();

    function handleCookieDeclaration() {
      if (cdElement.value) {
        return cookieDeclaration(cdElement.value);
      }
    }

    function handleDestroyCookieDeclaration() {
      if (cdElement.value) {
        return destroyCookieDeclaration(cdElement.value);
      }
    }

    return {
      consentBanner,
      cookieDeclaration: handleCookieDeclaration,
      cdElement,
      destroyConsentBanner,
      destroyCookieDeclaration: handleDestroyCookieDeclaration,
      destroyCookieDeclarationRaw,
      resetConsentBanner,
      renew,
    };
  },
});

const CookiebotRawDeclarationComponent = defineComponent({
  name: "CookiebotRawDeclarationComponent",
  setup() {
    const { cookieDeclaration } = useCookiebot();

    return {
      cookieDeclarationRaw: cookieDeclaration,
    };
  },
  template: "<div />",
});

describe("Cookiebot - composable", () => {
  beforeEach(() => {
    const cbEl = document.getElementById("AppCookiebotConsentBanner");
    const cdEl = document.getElementById("AppCookiebotCookieDeclaration");
    const createdDeclarationScripts = document.querySelectorAll(
      "[data-cp-id='AppCookiebotCookieDeclaration']",
    );

    if (cbEl) {
      cbEl.remove();
    }

    if (cdEl) {
      cdEl.remove();
    }

    createdDeclarationScripts.forEach((element) => {
      element.remove();
    });

    window.Cookiebot = undefined;
  });

  test("Injects consent banner accordingly", async () => {
    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    await wrapper.vm.consentBanner();

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const cbScriptTag = document.getElementById(
      "AppCookiebotConsentBanner",
    ) as HTMLScriptElement | null;

    const cbId = cbScriptTag?.getAttribute("data-cbid");

    expect(cbId).toContain(import.meta.env.VITE_COOKIEBOT_ID);
  });

  test("Adds the consent banner as the first child of head", async () => {
    const existingScript = document.createElement("script");
    document.head.prepend(existingScript);

    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [cookieBot, { cookiebotId: import.meta.env.VITE_COOKIEBOT_ID }],
        ],
      },
    });

    await wrapper.vm.consentBanner();

    const script = document.head.firstElementChild as HTMLScriptElement;

    expect(script.id).toBe("AppCookiebotConsentBanner");
    expect(script.async).toBe(false);
    expect(script.getAttribute("fetchpriority")).toBe("high");

    await wrapper.vm.resetConsentBanner();

    expect(document.head.firstElementChild?.id).toBe(
      "AppCookiebotConsentBanner",
    );
    expect(
      document.querySelectorAll("#AppCookiebotConsentBanner"),
    ).toHaveLength(1);

    existingScript.remove();
  });

  test("Uses the consent banner that the Vite plugin has added", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);
    const script = document.createElement("script");
    script.id = "AppCookiebotConsentBanner";
    script.setAttribute("data-cookiebot-html", "");
    document.head.prepend(script);
    spy.mockClear();

    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [cookieBot, { cookiebotId: import.meta.env.VITE_COOKIEBOT_ID }],
        ],
      },
    });

    await wrapper.vm.consentBanner();

    const banners = () =>
      document.querySelectorAll("#AppCookiebotConsentBanner");

    expect(Array.from(banners())).toEqual([script]);
    expect(spy).not.toHaveBeenCalled();

    await wrapper.vm.resetConsentBanner();

    expect(banners()).toHaveLength(1);
    expect(script.isConnected).toBe(false);
  });

  test("Injects cookiedeclaration accordingly", async () => {
    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    await wrapper.vm.cookieDeclaration();

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const cdScriptTag = wrapper.find("[data-cp-id]");

    expect(cdScriptTag.attributes("src")).toContain(
      import.meta.env.VITE_COOKIEBOT_ID,
    );
    expect(cdScriptTag.attributes("data-cp-id")).toContain(
      "AppCookiebotCookieDeclaration",
    );
  });

  test("Destroys consent banner", async () => {
    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    await wrapper.vm.consentBanner();

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    expect(
      document.getElementById("AppCookiebotConsentBanner")?.id,
    ).toBeDefined();

    await wrapper.vm.destroyConsentBanner();

    expect(
      document.getElementById("AppCookiebotConsentBanner")?.id,
    ).toBeUndefined();
  });

  test("Destroys cookiedeclaration and empties context", async () => {
    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    await wrapper.vm.cookieDeclaration();

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    expect(wrapper.find("[data-cp-id]").exists()).toBeTruthy();

    await wrapper.vm.destroyCookieDeclaration();

    expect(wrapper.find("[data-cp-id]").exists()).toBeFalsy();

    expect(wrapper.html()).toEqual("<div></div>");
  });

  test("Destroys cookiedeclaration when script exists by id", async () => {
    const wrapper = await mount(CookiebotComponent, {
      attachTo: document.body,
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    const script = document.createElement("script");
    script.id = "AppCookiebotCookieDeclaration";
    wrapper.element.appendChild(script);

    await wrapper.vm.destroyCookieDeclaration();

    expect(wrapper.find("#AppCookiebotCookieDeclaration").exists()).toBeFalsy();
    expect(wrapper.html()).toEqual("<div></div>");
  });

  test("Resets the consent banner", async () => {
    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    await wrapper.vm.consentBanner();
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    await wrapper.vm.resetConsentBanner();
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const cbScriptTag = document.getElementById(
      "AppCookiebotConsentBanner",
    ) as HTMLScriptElement | null;

    expect(cbScriptTag).not.toBeNull();
    expect(cbScriptTag?.getAttribute("data-cbid")).toBe(
      import.meta.env.VITE_COOKIEBOT_ID,
    );
  });

  test("Warns when cookiedeclaration is called without a cookiebot id", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);

    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [[cookieBot]],
      },
    });

    await wrapper.vm.cookieDeclaration();

    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("No Cookiebot ID found"),
    );
  });

  test("Warns when cookiedeclaration receives no element", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);

    const wrapper = await mount(CookiebotRawDeclarationComponent);

    await wrapper.vm.cookieDeclarationRaw(null);

    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining(
        "No HTML element or element ref is given to inject cookie declaration script",
      ),
    );
  });

  test("Warns when cookiedeclaration is already present", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);
    const wrapper = await mount(CookiebotComponent, {
      attachTo: document.body,
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    const script = document.createElement("script");
    script.setAttribute("data-cp-id", "AppCookiebotCookieDeclaration");
    wrapper.element.appendChild(script);

    await wrapper.vm.cookieDeclaration();

    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("Consent page already initialized"),
    );
  });

  test("Adds culture to cookiedeclaration script when provided", async () => {
    const CookiebotCultureComponent = defineComponent({
      template: '<div ref="cdElement"></div>',
      setup() {
        const cdElement = ref<HTMLDivElement | null>(null);
        const { cookieDeclaration } = useCookiebot({
          culture: "en",
        });

        return {
          cdElement,
          cookieDeclaration: () =>
            cdElement.value && cookieDeclaration(cdElement.value),
        };
      },
    });

    const wrapper = await mount(CookiebotCultureComponent, {
      attachTo: document.body,
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    await wrapper.vm.cookieDeclaration();

    const cdScriptTag = wrapper.find("[data-cp-id]");
    expect(cdScriptTag.attributes("data-culture")).toBe("en");
  });

  test("Warns when destroy cookiedeclaration is called without an element", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);
    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [[cookieBot]],
      },
    });

    await wrapper.vm.destroyCookieDeclarationRaw(null);

    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining(
        "No HTML element or element ref is given. Aborting",
      ),
    );
  });

  test("Destroys cookiedeclaration when script exists by data-cp-id", async () => {
    const wrapper = await mount(CookiebotComponent, {
      attachTo: document.body,
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    const script = document.createElement("script");
    script.setAttribute("data-cp-id", "AppCookiebotCookieDeclaration");
    wrapper.element.appendChild(script);

    await wrapper.vm.destroyCookieDeclaration();

    expect(
      wrapper.find("[data-cp-id='AppCookiebotCookieDeclaration']").exists(),
    ).toBeFalsy();
    expect(wrapper.html()).toEqual("<div></div>");
  });

  test("Leaves a cookiedeclaration in another element alone", async () => {
    const wrapper = await mount(CookiebotComponent, {
      attachTo: document.body,
      global: {
        plugins: [[cookieBot, { cookiebotId: "test-id" }]],
      },
    });
    const other = document.createElement("div");
    other.innerHTML = "<p>Other content</p>";

    await wrapper.vm.cookieDeclaration();
    await wrapper.vm.destroyCookieDeclarationRaw(other);

    expect(other.innerHTML).toBe("");
    expect(wrapper.find("[data-cp-id]").exists()).toBeTruthy();
    wrapper.unmount();
  });

  test("Triggers an error when no cookiebot id is given", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);

    await mount(CookiebotComponent, {
      global: {
        plugins: [[cookieBot]],
      },
    });

    expect(spy).toHaveBeenCalled();
  });

  test("Triggers a notice when consent banner is already present", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);

    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    await wrapper.vm.consentBanner();

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    await wrapper.vm.consentBanner();

    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("Consent banner already initialized"),
    );
  });

  test("Adds the consent banner after an existing one is removed", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);

    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    const existingScript = document.createElement("script");
    existingScript.id = "AppCookiebotConsentBanner";
    document.body.appendChild(existingScript);

    await wrapper.vm.consentBanner();

    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("Consent banner already initialized"),
    );

    existingScript.remove();

    await wrapper.vm.consentBanner();

    const cbScriptTag = document.getElementById(
      "AppCookiebotConsentBanner",
    ) as HTMLScriptElement | null;

    expect(cbScriptTag).not.toBeNull();
  });

  test("Triggers an error when Cookiebot cannot renew", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);

    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [[cookieBot]],
      },
    });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    await wrapper.vm.renew();

    expect(spy).toHaveBeenCalled();
  });

  test("Does not add scripts twice", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);

    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    await wrapper.vm.consentBanner();
    await wrapper.vm.consentBanner();
    await wrapper.vm.consentBanner();

    await wrapper.vm.cookieDeclaration();
    await wrapper.vm.cookieDeclaration();
    await wrapper.vm.cookieDeclaration();

    expect(spy.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  test("Warns when consent banner is called twice at once", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);

    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    const firstCall = wrapper.vm.consentBanner();
    const secondCall = wrapper.vm.consentBanner();

    await Promise.all([firstCall, secondCall]);

    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("Consent banner already initialized"),
    );
  });

  test("Warns when cookie declaration is called twice at once", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);

    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    const firstCall = wrapper.vm.cookieDeclaration();
    const secondCall = wrapper.vm.cookieDeclaration();

    await Promise.all([firstCall, secondCall]);

    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("Consent page already initialized"),
    );
  });

  test("Renews when Cookiebot renew is available", async () => {
    const renew = vi.fn();
    window.Cookiebot = {
      renew,
    } as unknown as typeof window.Cookiebot;

    const wrapper = await mount(CookiebotComponent, {
      global: {
        plugins: [[cookieBot]],
      },
    });

    await wrapper.vm.renew();

    expect(renew).toHaveBeenCalledTimes(1);
  });

  test("Adds the cookie declaration after an existing one is removed", async () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => false);

    const wrapper = await mount(CookiebotComponent, {
      attachTo: document.body,
      global: {
        plugins: [
          [
            cookieBot,
            {
              cookiebotId: import.meta.env.VITE_COOKIEBOT_ID,
            },
          ],
        ],
      },
    });

    const existingScript = document.createElement("script");
    existingScript.setAttribute("data-cp-id", "AppCookiebotCookieDeclaration");
    wrapper.element.appendChild(existingScript);

    await wrapper.vm.cookieDeclaration();

    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("Consent page already initialized"),
    );

    existingScript.remove();

    await wrapper.vm.cookieDeclaration();

    const cdScriptTag = wrapper.find(
      "[data-cp-id='AppCookiebotCookieDeclaration']",
    );

    expect(cdScriptTag.exists()).toBeTruthy();
  });
});
