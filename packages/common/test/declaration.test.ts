import { afterEach, expect, test } from "vitest";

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

test("adds only one cookie declaration to the page", () => {
  addCookieDeclaration(createElement(), options);

  const other = createElement();
  expect(addCookieDeclaration(other, options)).toBe(false);
  expect(other.innerHTML).toBe("");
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
