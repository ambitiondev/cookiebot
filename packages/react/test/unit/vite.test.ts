// @vitest-environment node

import react from "@vitejs/plugin-react";
import { createServer } from "vite";
import { expect, test, vi } from "vitest";

import { cookiebot } from "../../src/vite";

// The tests of the common package use the plugin in a real build and dev server
test("creates the Vite plugin with the name of this package", () => {
  const warn = vi.fn();
  const plugin = cookiebot({ cookiebotId: "" });

  plugin.configResolved({ logger: { warn } });
  expect(plugin.name).toBe("react-cookiebot");
  expect(warn).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining("[react-cookiebot] No Cookiebot ID found"),
  );
});

// Automatic blocking would stop the app, because this script has to run first
test("leaves the inline script of the React plugin alone", async () => {
  const server = await createServer({
    appType: "custom",
    configFile: false,
    logLevel: "silent",
    plugins: [react(), cookiebot({ cookiebotId: "id", blockingMode: "auto" })],
    server: { middlewareMode: true, ws: false },
  });
  const html = await server.transformIndexHtml("/", "<html><head></head></html>");

  await server.close();
  expect(html).toContain("/@react-refresh");
  expect(html.match(/<script(?![^>]*(ignore|uc\.js))/g)).toBeNull();
});
