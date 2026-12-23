import { setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

import {
  BANNER_SCRIPT,
  DECLARATION_SCRIPT,
  openPage,
  TEST_COOKIEBOT_ID,
} from "./utils";

describe("module options", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("./fixtures/basic", import.meta.url)),
    browser: true,
    nuxtConfig: { cookiebot: { cookiebotId: TEST_COOKIEBOT_ID } } as object,
  });

  test("passes the ID and all options to the consent banner script", async () => {
    const { page } = await openPage("/");
    const script = page.locator(BANNER_SCRIPT);

    expect(await script.count()).toBe(1);
    expect(await script.getAttribute("data-cbid")).toBe(TEST_COOKIEBOT_ID);
    expect(await script.getAttribute("data-type")).toBe("optinout");
    expect(await script.getAttribute("data-level")).toBe("strict");
    expect(await script.getAttribute("data-culture")).toBe("nl-NL");
    expect(await script.getAttribute("data-blockingmode")).toBe("auto");
    expect(await script.getAttribute("data-consentmode")).toBe("disabled");
  });

  test("renders the cookie declaration with all options and logs nothing", async () => {
    const { page, logs } = await openPage("/");
    const wrapper = page.getByTestId("cookie-declaration");
    const script = wrapper.locator(DECLARATION_SCRIPT);

    await wrapper.getByTestId("declaration-content").waitFor();

    expect(await script.count()).toBe(1);
    expect(await script.getAttribute("data-type")).toBe("optinout");
    expect(await script.getAttribute("data-level")).toBe("strict");
    expect(await script.getAttribute("data-culture")).toBe("nl-NL");
    expect(await script.getAttribute("data-blockingmode")).toBe("auto");
    expect(await script.getAttribute("data-consentmode")).toBe("disabled");
    expect(logs).toEqual([]);
  });
});
