import { expect, test, vi } from "vitest";

import { createVitePlugin } from "../src";

// See vite.test.ts for a real build and dev server
const plugin = createVitePlugin("test-package", { cookiebotId: "test-id" });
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

test("only warns without an ID, with the name of the package", () => {
  const warn = vi.fn();

  plugin.configResolved({ logger: { warn } });
  expect(warn).not.toHaveBeenCalled();

  createVitePlugin("test-package", { cookiebotId: "" }).configResolved({
    logger: { warn },
  });
  expect(warn).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining("[test-package] No Cookiebot ID found"),
  );
});
