// @vitest-environment node

import { expect, test, vi } from "vitest";

import { cookiebot } from "../src";

// See build.test.ts for a real build and dev server
const plugin = cookiebot({ cookiebotId: "test-id" });
const html =
  '<script type="module" src="/assets/index.js"></script><script type="module" src="https://tracker.test/a.js"></script><script src="/b.js"></script>';

test.each([
  { name: "build", context: { bundle: { "assets/index.js": {} } } },
  { name: "dev server", context: {} },
])("adds the banner and marks the scripts of the app in the $name", ({ context }) => {
  const result = plugin.transformIndexHtml.handler(html, context);

  expect(result.html).toBe(
    html.replace("<script", '<script data-cookieconsent="ignore"'),
  );
  expect(result.tags).toMatchObject([
    {
      attrs: {
        "data-cbid": "test-id",
        "data-cookiebot-html": true,
        src: "https://consent.cookiebot.com/uc.js",
      },
      injectTo: "head-prepend",
    },
  ]);
});

test("only warns without an ID", () => {
  const warn = vi.fn();

  plugin.configResolved({ logger: { warn } });
  expect(warn).not.toHaveBeenCalled();

  cookiebot({ cookiebotId: "" }).configResolved({ logger: { warn } });
  expect(warn).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining("[vite-cookiebot] No Cookiebot ID found"),
  );
});

test.each([
  { page: '<!doctype html><html lang="de-DE"><head></head></html>', culture: "de" },
  { page: "<html class='a' lang=fr><head></head></html>", culture: "fr" },
  { page: '<html data-lang="de"><p lang="fr"></p></html>', culture: undefined },
])("reads culture $culture from the HTML", ({ page, culture }) => {
  const [{ attrs }] = cookiebot({
    cookiebotId: "test-id",
    culture: "page",
  }).transformIndexHtml.handler(page, {}).tags;

  expect(attrs["data-culture"]).toBe(culture);
  expect(attrs["data-page-culture"]).toBe("true");
});
