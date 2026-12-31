import { afterEach, describe, expect, test } from "vitest";

import { addCookieDeclaration, removeCookieDeclaration } from "../src";

const options = { cookiebotId: "test-id", culture: "nl" };

function createElement(attach = true) {
  const element = document.createElement("div");
  if (attach) document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.innerHTML = "";
});

test("adds the cookie declaration with the options", () => {
  const element = createElement();

  expect(addCookieDeclaration(element, options)).toBe(true);

  const script = element.querySelector("script");
  expect(script?.src).toBe("https://consent.cookiebot.com/test-id/cd.js");
  expect(script?.dataset.culture).toBe("nl");
});

test("adds only one cookie declaration to an element", () => {
  const element = createElement();

  expect(addCookieDeclaration(element, options)).toBe(true);
  expect(addCookieDeclaration(element, options)).toBe(false);
  expect(element.children).toHaveLength(1);
});

test("replaces the cookie declaration in another element", () => {
  const previous = createElement();
  const next = createElement();

  addCookieDeclaration(previous, options);

  expect(addCookieDeclaration(next, options)).toBe(true);
  expect(previous.querySelector("script")).toBeNull();
  expect(next.querySelector("script")).not.toBeNull();
});

test("adds only one cookie declaration to an element outside the page", () => {
  const element = createElement(false);

  expect(addCookieDeclaration(element, options)).toBe(true);
  expect(addCookieDeclaration(element, options)).toBe(false);
  expect(element.children).toHaveLength(1);
});

test("removes the cookie declaration, so it can be added again", () => {
  const element = createElement();

  addCookieDeclaration(element, options);
  // Cookiebot adds its content before the script
  element.prepend(document.createElement("p"));
  removeCookieDeclaration(element);

  expect(element.innerHTML).toBe("");
  expect(addCookieDeclaration(element, options)).toBe(true);
});

// Cookiebot fills any declaration it finds, also one that was added later
describe("while Cookiebot is still loading", () => {
  const getScript = () => document.querySelector("script")!;
  const getCultures = () =>
    Array.from(document.querySelectorAll(".CookieDeclaration"), (content) =>
      content.getAttribute("lang"),
    );
  let culture: string | undefined;

  /** The first script of Cookiebot, which reads the options */
  async function runFirstScript(script = getScript()) {
    culture = script.dataset.culture;
    script.id = "CookieDeclaration";
    await Promise.resolve();
  }

  /** The second script, which adds the content */
  async function runSecondScript(script = getScript()) {
    script.insertAdjacentHTML(
      "beforebegin",
      `<div><div class="CookieDeclaration" lang="${culture}"></div></div>`,
    );
    await Promise.resolve();
  }

  /** Make sure that nothing is loading, also from another test */
  async function finish() {
    const element = createElement();

    addCookieDeclaration(element, options);
    await runFirstScript();
    await runSecondScript();
    document.body.innerHTML = "";
  }

  test("uses the same script with the new options", async () => {
    await finish();

    const element = createElement();

    addCookieDeclaration(element, { ...options, level: "strict" });

    const script = getScript();

    // Cookiebot can put its second script here, which isn't the content
    element.prepend(document.createElement("script"));
    await Promise.resolve();
    removeCookieDeclaration(element);
    expect(element.innerHTML).toBe("");
    addCookieDeclaration(element, { ...options, culture: "de" });
    expect(document.querySelectorAll("script")).toHaveLength(1);
    expect(getScript()).toBe(script);
    expect(script.dataset).toMatchObject({ culture: "de" });
    expect(script.dataset).not.toHaveProperty("level");

    await runFirstScript();
    await runSecondScript();
    expect(getCultures()).toEqual(["de"]);
    expect(getScript()).toBe(script);
  });

  test("loads it again when the options change too late", async () => {
    await finish();

    const element = createElement();

    addCookieDeclaration(element, options);

    const script = getScript();

    await runFirstScript();
    removeCookieDeclaration(element);
    addCookieDeclaration(element, { ...options, culture: "de" });
    await runSecondScript();

    // Replaced by a new script, which Cookiebot has to run again
    expect(getCultures()).toEqual([]);
    expect(getScript()).not.toBe(script);
    await runFirstScript();
    await runSecondScript();
    expect(getCultures()).toEqual(["de"]);
  });

  test("can be done after the declaration is removed", async () => {
    await finish();

    const element = createElement();

    addCookieDeclaration(element, options);

    const script = getScript();

    await runFirstScript();
    removeCookieDeclaration(element);
    await runSecondScript(script);
    expect(getCultures()).toEqual([]);

    addCookieDeclaration(element, options);
    expect(getScript()).not.toBe(script);
  });

  test.each([
    { name: "first", src: undefined },
    { name: "second", src: "https://consent.cookiebot.com/test-id/cdreport.js" },
  ])("can be tried again when the $name script fails", async ({ src }) => {
    await finish();

    const element = createElement();

    addCookieDeclaration(element, options);

    const script = getScript();
    let failed = script;

    if (src) {
      failed = document.createElement("script");
      failed.type = "text/plain";
      failed.src = src;
      document.body.prepend(failed);
      await runFirstScript(script);
    }
    failed.dispatchEvent(new Event("error"));
    removeCookieDeclaration(element);
    addCookieDeclaration(element, options);

    expect(element.querySelector("script")).not.toBe(script);
  });
});
