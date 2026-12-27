import { describe, expect, test, vi } from "vitest";

vi.mock("#imports", () => ({ useRuntimeConfig: vi.fn() }));

import { ignoreNuxtScripts } from "../../src/runtime/server/ignore-nuxt-scripts";

const mark = (html: string) => ignoreNuxtScripts(html, "/_nuxt/");

describe("ignoreNuxtScripts", () => {
  test.each([
    '<script type="module" src="/_nuxt/entry.js" crossorigin></script>',
    '<script type="module" src="https://cdn.test/_nuxt/entry.js"></script>',
    '<script type="importmap">{"imports":{}}</script>',
    "<script>window.__NUXT__={};window.__NUXT__.config={}</script>",
    '<script nonce="abc">window.__NUXT__={}</script>',
  ])("marks %s", (html) => {
    expect(mark(html)).toBe(
      html.replace("<script", '<script data-cookieconsent="ignore"'),
    );
  });

  test.each([
    '<script src="https://tracker.test/tracker.js"></script>',
    '<script type="module" src="/custom.js"></script>',
    "<script>track('/_nuxt/')</script>",
    '<script data-cookieconsent="marketing" src="/_nuxt/custom.js"></script>',
  ])("leaves %s alone", (html) => {
    expect(mark(html)).toBe(html);
  });
});
