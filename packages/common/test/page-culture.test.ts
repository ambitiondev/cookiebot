import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  addCookieDeclaration,
  CONSENT_BANNER_URL,
  createVitePlugin,
  getBannerAttributes,
  removeCookieDeclaration,
  setBannerCulture,
  watchPage,
} from "../src";

const options = { cookiebotId: "test-id", culture: "page" };
const { documentElement: html } = document;
const getBanner = () => document.querySelector<HTMLElement>("#banner");
const getDeclaration = () => document.querySelector("script[src$='/cd.js']");
const getCulture = (script: Element | null) =>
  script?.getAttribute("data-culture");
const setLanguage = async (language: string) => {
  html.lang = language;
  // The observer runs after this
  await Promise.resolve();
};

function addBanner(culture = "page") {
  const attributes = Object.entries(
    getBannerAttributes({ ...options, culture }),
  ).map(([name, value]) => `${name}="${value}"`);

  document.head.innerHTML = `<script type="text/plain" id="banner" src="${CONSENT_BANNER_URL}" ${attributes.join(" ")}></script>`;
}

beforeEach(() => {
  html.lang = "nl-NL";
});

afterEach(async () => {
  document.head.replaceChildren();
  document.body.replaceChildren();
  await setLanguage("");
  window.Cookiebot = undefined;
  window.CookieConsentDialog = undefined;
});

test.each([
  { language: "nl", culture: "nl" },
  { language: "nl-NL", culture: "nl" },
  { language: "PT_br", culture: "pt" },
  // Cookiebot uses the language of the browser then
  { language: "", culture: undefined },
])("uses culture $culture for lang '$language'", ({ language, culture }) => {
  html.lang = language;

  expect(getBannerAttributes(options)["data-culture"]).toBe(culture);
});

test("doesn't change a culture that isn't the page", () => {
  expect(
    getBannerAttributes({ ...options, culture: "pt-BR" }),
  ).toMatchObject({ "data-culture": "pt-BR" });
});

test("works on the server, which doesn't know the page", () => {
  vi.stubGlobal("document", undefined);

  const attributes = getBannerAttributes(options);

  expect(watchPage).not.toThrow();
  vi.unstubAllGlobals();

  expect(attributes).not.toHaveProperty("data-culture");
  expect(attributes["data-page-culture"]).toBe("true");
});

test.each([
  { page: '<!doctype html><html lang="de-DE"><head></head></html>', culture: "de" },
  { page: "<html class='a' lang=fr><head></head></html>", culture: "fr" },
  { page: '<html data-lang="de"><p lang="fr"></p></html>', culture: undefined },
])("reads culture $culture from the HTML with Vite", ({ page, culture }) => {
  // Vite doesn't have a page
  vi.stubGlobal("document", undefined);

  const plugin = createVitePlugin("test-package", options);
  const [{ attrs }] = plugin.transformIndexHtml.handler(page, {}).tags;

  vi.unstubAllGlobals();
  expect(attrs["data-culture"]).toBe(culture);
  expect(attrs["data-page-culture"]).toBe("true");
});

describe("banner", () => {
  test("follows the page, and shows an open banner again", async () => {
    const show = vi.fn();

    watchPage();
    addBanner();
    window.Cookiebot = { show } as unknown as typeof window.Cookiebot;
    window.CookieConsentDialog = { visible: true };

    await setLanguage("de-DE");
    expect(getCulture(getBanner())).toBe("de");
    // Still the same language for Cookiebot
    await setLanguage("de-AT");
    expect(show).toHaveBeenCalledTimes(1);

    await setLanguage("");
    expect(getCulture(getBanner())).toBe("de");
  });

  test("uses a language that was set before the app was ready", async () => {
    vi.resetModules();
    addBanner();
    html.lang = "fr";

    const { watchPage } = await import("../src");

    watchPage();
    expect(getCulture(getBanner())).toBe("fr");
  });

  test("keeps another culture, until it has to follow the page again", async () => {
    watchPage();
    addBanner();
    setBannerCulture("es");
    await setLanguage("de");
    expect(getCulture(getBanner())).toBe("es");

    setBannerCulture("page");
    expect(getCulture(getBanner())).toBe("de");
    await setLanguage("fr");
    expect(getCulture(getBanner())).toBe("fr");
  });
});

describe("cookie declaration", () => {
  function addDeclaration(culture = "page") {
    const element = document.createElement("div");

    document.body.append(element);
    addCookieDeclaration(element, { ...options, culture });

    return element;
  }

  test("is loaded again in the new language, once", async () => {
    watchPage();
    addDeclaration();

    const first = getDeclaration();

    expect(getCulture(first)).toBe("nl");
    await setLanguage("nl-BE");
    // For a moment, some frameworks remove it
    await setLanguage("");
    expect(getDeclaration()).toBe(first);

    await setLanguage("de");
    expect(getCulture(getDeclaration())).toBe("de");
    expect(document.querySelectorAll("script")).toHaveLength(1);
  });

  test("doesn't change a banner with its own culture", async () => {
    watchPage();
    addBanner("es");
    addDeclaration();
    await setLanguage("de");

    expect(getCulture(getBanner())).toBe("es");
    expect(getCulture(getDeclaration())).toBe("de");
  });

  test("stays the same with its own culture", async () => {
    watchPage();
    addDeclaration();
    addDeclaration("es");
    await setLanguage("de");

    expect(getCulture(getDeclaration())).toBe("es");
  });

  test("doesn't come back after it's removed", async () => {
    watchPage();

    const element = addDeclaration();

    removeCookieDeclaration(element);
    await setLanguage("de");
    expect(element.innerHTML).toBe("");
  });
});
