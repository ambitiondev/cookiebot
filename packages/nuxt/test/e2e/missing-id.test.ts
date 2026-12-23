import { setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

import { openPage } from "./utils";

describe("missing Cookiebot ID", async () => {
  await setup({
    rootDir: fileURLToPath(
      new URL("./fixtures/no-auto-banner", import.meta.url),
    ),
    browser: true,
    nuxtConfig: { cookiebot: { cookiebotId: "" } } as object,
  });

  test("rejects the cookie declaration", async () => {
    const { page } = await openPage("/composable");

    await page.getByTestId("show-declaration").click();
    await page
      .getByTestId("error")
      .filter({ hasText: "missing properties: cookiebotId" })
      .waitFor();
    expect(await page.getByTestId("declaration").innerHTML()).toBe("");
  });
});
