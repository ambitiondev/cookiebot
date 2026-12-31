// @vitest-environment jsdom

import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";
import { computed, defineComponent, nextTick, ref } from "vue";

import { cookieBot, useCookiebot } from "../src";

type Settings = Parameters<typeof useCookiebot>[0];

const getBanner = () => document.getElementById("AppCookiebotConsentBanner");

/** Mount a component that uses Cookiebot, and return the composable */
function setup(settings: Settings, culture?: string) {
  let cookiebot!: ReturnType<typeof useCookiebot>;

  const wrapper = mount(
    defineComponent({
      setup() {
        cookiebot = useCookiebot(settings);
      },
      template: "<div />",
    }),
    {
      attachTo: document.body,
      global: { plugins: [[cookieBot, { cookiebotId: "test-id", culture }]] },
    },
  );

  return { cookiebot, wrapper };
}

/** Add an open, unanswered banner. Returns the function that shows it again. */
function openBanner() {
  const show = vi.fn();

  window.Cookiebot = { show } as unknown as typeof window.Cookiebot;
  window.CookieConsentDialog = { visible: true };

  return show;
}

afterEach(() => {
  getBanner()?.remove();
  document.body.replaceChildren();
  window.Cookiebot = undefined;
  window.CookieConsentDialog = undefined;
});

describe("culture of the consent banner", () => {
  test("follows a ref, also after the component is gone", async () => {
    const culture = ref("en");
    const { cookiebot, wrapper } = setup({ culture });

    await cookiebot.consentBanner();
    expect(getBanner()?.dataset.culture).toBe("en");

    const show = openBanner();

    culture.value = "nl";
    await nextTick();
    expect(getBanner()?.dataset.culture).toBe("nl");

    wrapper.unmount();
    culture.value = "de";
    await nextTick();
    expect(getBanner()?.dataset.culture).toBe("de");
    expect(show).toHaveBeenCalledTimes(2);
  });

  test.each([
    { banner: "its own banner", html: "" },
    {
      banner: "the banner of the Vite plugin",
      html: '<script type="text/plain" id="AppCookiebotConsentBanner" src="https://consent.cookiebot.com/uc.js" data-cookiebot-html></script>',
    },
  ])("follows the ref of the last page with $banner", async ({ html }) => {
    vi.spyOn(console, "warn").mockImplementation(() => false);
    document.head.innerHTML = html;

    const first = ref("en");
    const second = ref("nl");
    const page = setup({ culture: first });

    await page.cookiebot.consentBanner();
    page.wrapper.unmount();
    await setup({ culture: second }).cookiebot.consentBanner();
    expect(getBanner()?.dataset.culture).toBe("nl");

    first.value = "fr";
    await nextTick();
    expect(getBanner()?.dataset.culture).toBe("nl");

    second.value = "de";
    await nextTick();
    expect(getBanner()?.dataset.culture).toBe("de");
  });

  test("follows a computed when consentBanner() is called in setup", async () => {
    const locale = ref("en-US");
    let cookiebot!: ReturnType<typeof useCookiebot>;
    const wrapper = mount(
      defineComponent({
        setup() {
          cookiebot = useCookiebot({
            culture: computed(() => locale.value.slice(0, 2)),
          });
          cookiebot.consentBanner();
        },
        template: "<div />",
      }),
      { global: { plugins: [[cookieBot, { cookiebotId: "test-id" }]] } },
    );

    await nextTick();
    wrapper.unmount();
    locale.value = "nl-NL";
    await nextTick();

    expect(getBanner()?.dataset.culture).toBe("nl");
  });

  test("changes to a culture that isn't a ref, also when it's already there", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => false);

    for (const culture of ["de", "nl", undefined]) {
      await setup({ culture }).cookiebot.consentBanner();
      // Without its own culture, a component leaves the banner alone
      expect(getBanner()?.dataset.culture).toBe(culture ?? "nl");
    }
  });

  test("uses the current culture after a reset and keeps following", async () => {
    const culture = ref("en");
    const { cookiebot } = setup({ culture });

    await cookiebot.consentBanner();
    culture.value = "nl";
    await nextTick();
    await cookiebot.resetConsentBanner();
    expect(getBanner()?.dataset.culture).toBe("nl");

    const show = openBanner();

    culture.value = "de";
    await nextTick();
    expect(getBanner()?.dataset.culture).toBe("de");
    expect(show).toHaveBeenCalledTimes(1);
  });

  test("stops following when the banner is destroyed", async () => {
    const culture = ref("en");
    const { cookiebot } = setup({ culture });

    // Not awaited, so the banner is gone before it's followed
    const added = cookiebot.consentBanner();
    await cookiebot.destroyConsentBanner();
    await added;

    const other = setup({ culture: "de" }).cookiebot;

    await other.consentBanner();
    culture.value = "nl";
    await nextTick();

    expect(getBanner()?.dataset.culture).toBe("de");
  });

  test("applies a ref to the banner of the Vite plugin and follows it", async () => {
    document.head.innerHTML =
      '<script type="text/plain" id="AppCookiebotConsentBanner" src="https://consent.cookiebot.com/uc.js" data-cookiebot-html data-cbid="vite-id"></script>';

    const culture = ref("nl");
    const { cookiebot } = setup({ culture });

    await cookiebot.consentBanner();
    // For example on another page
    await cookiebot.consentBanner();
    expect(getBanner()?.dataset.culture).toBe("nl");

    const show = openBanner();

    culture.value = "de";
    await nextTick();
    expect(getBanner()?.dataset.culture).toBe("de");
    expect(show).toHaveBeenCalledTimes(1);
  });
});

test("a cookie declaration uses the culture of the moment it's added", async () => {
  const culture = ref("en");
  const { cookiebot } = setup({ culture });
  const element = document.createElement("div");

  culture.value = "nl";
  await cookiebot.cookieDeclaration(element);

  expect(element.querySelector("script")?.dataset.culture).toBe("nl");
});

describe("culture of the page", () => {
  const setLanguage = async (language: string) => {
    document.documentElement.lang = language;
    await nextTick();
  };

  afterEach(() => setLanguage(""));

  test("is followed by the banner and the declaration", async () => {
    await setLanguage("nl-NL");

    const { cookiebot } = setup({ culture: "page" });
    const element = document.body.appendChild(document.createElement("div"));
    const getCultures = () => [
      getBanner()?.dataset.culture,
      element.querySelector("script")?.dataset.culture,
    ];

    await cookiebot.consentBanner();
    await cookiebot.cookieDeclaration(element);
    expect(getCultures()).toEqual(["nl", "nl"]);

    await setLanguage("de-DE");
    expect(getCultures()).toEqual(["de", "de"]);
  });

  test("is followed again when a ref becomes empty", async () => {
    await setLanguage("nl");

    const culture = ref<string | undefined>("es");

    await setup({ culture }, "page").cookiebot.consentBanner();
    expect(getBanner()?.dataset.culture).toBe("es");

    culture.value = undefined;
    await nextTick();
    expect(getBanner()?.dataset.culture).toBe("nl");
    await setLanguage("fr");
    expect(getBanner()?.dataset.culture).toBe("fr");
  });

  test("is followed instead of a ref from before", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => false);
    await setLanguage("nl");

    const culture = ref("en");

    await setup({ culture }).cookiebot.consentBanner();
    await setup({ culture: "page" }).cookiebot.consentBanner();
    expect(getBanner()?.dataset.culture).toBe("nl");

    culture.value = "fr";
    await nextTick();
    expect(getBanner()?.dataset.culture).toBe("nl");
  });
});
