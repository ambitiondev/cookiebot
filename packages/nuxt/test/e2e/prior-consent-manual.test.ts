import { setup } from "@nuxt/test-utils/e2e";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

import {
  getRanScripts,
  openTrackedPage,
  TRACKERS,
} from "./prior-consent-utils";
import { TEST_COOKIEBOT_ID } from "./utils";

describe("prior consent with manual blocking", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("./fixtures/prior-consent", import.meta.url)),
    browser: true,
    nuxtConfig: {
      cookiebot: { blockingMode: "none", cookiebotId: TEST_COOKIEBOT_ID },
    } as object,
  });

  test("only blocks marked scripts until consent", async () => {
    const page = await openTrackedPage("/");
    const ran = await getRanScripts(page);
    const unmarked = TRACKERS.filter((name) => !name.startsWith("marked"));

    expect(ran[0]).toBe("cookiebot");
    expect(ran.slice(1).toSorted()).toEqual(unmarked);

    await page.evaluate(() => window.__answer(true));
    expect((await getRanScripts(page)).slice(1).toSorted()).toEqual(TRACKERS);
  });

  test("runs marked scripts on the next page after consent", async () => {
    const page = await openTrackedPage("/");

    await page.evaluate(() => window.__answer(true));
    await page.getByTestId("to-about").click();
    await page.getByRole("heading", { name: "About" }).waitFor();

    expect(await getRanScripts(page)).toContain("about-marked");
  });

  test("runs every script once for a returning visitor", async () => {
    const page = await openTrackedPage("/", { returning: true });

    expect((await getRanScripts(page)).toSorted()).toEqual(
      ["cookiebot", ...TRACKERS].toSorted(),
    );

    await page.getByTestId("to-about").click();
    await page.getByRole("heading", { name: "About" }).waitFor();
    expect((await getRanScripts(page)).toSorted()).toEqual(
      ["about", "about-marked", "cookiebot", ...TRACKERS].toSorted(),
    );
  });
});
