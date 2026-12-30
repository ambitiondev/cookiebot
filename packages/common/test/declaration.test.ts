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
