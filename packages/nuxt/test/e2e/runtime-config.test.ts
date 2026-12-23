import { setup, startServer } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test, vi } from "vitest";

import { openPage, TEST_COOKIEBOT_ID } from "./utils";

const OTHER_COOKIEBOT_ID = "99999999-8888-7777-6666-555555555555";

// https://github.com/ambitiondev/cookiebot/issues/23
// https://github.com/ambitiondev/cookiebot/issues/24
describe("runtime config", async () => {
  // The ID known during the build must not end up in the page
  vi.stubEnv("NUXT_PUBLIC_COOKIEBOT_ID", "build-time-id");

  await setup({
    rootDir: fileURLToPath(
      new URL("./fixtures/runtime-config", import.meta.url),
    ),
    browser: true,
    env: { NUXT_PUBLIC_COOKIEBOT_ID: TEST_COOKIEBOT_ID },
  });

  async function expectCookiebotId(id: string) {
    const { page } = await openPage("/");
    const banner = page.locator('script[src$="/uc.js"]');
    const declaration = page
      .getByTestId("declaration")
      .locator('script[src$="/cd.js"]');

    await declaration.waitFor({ state: "attached" });
    expect(await banner.getAttribute("data-cbid")).toBe(id);
    expect(await declaration.getAttribute("src")).toBe(
      `https://consent.cookiebot.com/${id}/cd.js`,
    );
  }

  test("uses the ID set when the server starts", async () => {
    await expectCookiebotId(TEST_COOKIEBOT_ID);
  });

  test("uses another ID with the same build", async () => {
    await startServer({
      env: { NUXT_PUBLIC_COOKIEBOT_ID: OTHER_COOKIEBOT_ID },
    });
    await expectCookiebotId(OTHER_COOKIEBOT_ID);
  });
});
