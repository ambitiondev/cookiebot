import { expect, test, vi } from "vitest";

import { cookiebot } from "../src/vite";

// The tests of the common package use the plugin in a real build and dev server
test("creates the Vite plugin with the name of this package", () => {
  const warn = vi.fn();
  const plugin = cookiebot({ cookiebotId: "" });

  plugin.configResolved({ logger: { warn } });
  expect(plugin.name).toBe("vue-cookiebot");
  expect(warn).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining("[vue-cookiebot] No Cookiebot ID found"),
  );
});
