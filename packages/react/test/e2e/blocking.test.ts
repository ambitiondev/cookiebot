import { describe, expect, test } from "vitest";

import {
  APPS,
  DIALOG,
  getRanScripts,
  navigate,
  setup,
  switchLanguage,
} from "./utils";

/** Every tracker on the homepage. The marked ones never run without consent. */
const WIDGET = "_next/static/widget";
const UNMARKED = [WIDGET, "body", "head", "head-inline", "injected"];
const MARKED = ["marked", "marked-inline", "removes-itself", "statistics"];
/** Not found by Cookiebot, so it only has to wait for the results of the scan */
const UNKNOWN = ["cookiebot", "unknown"];
const HOME = [...UNKNOWN, ...UNMARKED, ...MARKED].toSorted();
const ABOUT = [...HOME, "about", "about-marked"].toSorted();

describe.each(APPS)("automatic blocking in %s", (app) => {
  const { getHtml, open } = setup(app, { TEST_BLOCKING_MODE: "auto" });

  test("has the banner in the HTML, before all other blocking scripts", async () => {
    const html = await getHtml();
    const scripts = html.match(/<script[^>]*>/g) ?? [];
    const blocking = scripts.filter(
      (tag) => !/\s(async|defer|noModule)\b/i.test(tag) && tag.includes("src="),
    );

    expect(blocking[0]).toContain("https://consent.cookiebot.com/uc.js");
    expect(blocking[0]).toContain('data-blockingmode="auto"');
    expect(blocking[0]).toContain('data-culture="en"');
  });

  test("only runs Cookiebot before the visitor answers", async () => {
    const { page } = await open();

    expect(await getRanScripts(page)).toEqual(UNKNOWN);
    expect(await page.evaluate(() => document.cookie)).toBe("unknown=1");
  });

  test("keeps the app working before the visitor answers", async () => {
    const { errors, page } = await open();
    const button = page.getByTestId("count");

    await button.click();
    expect(await button.textContent()).toBe("1");

    // Every page has its own code, which is loaded now
    await navigate(page, "About");
    await navigate(page, "Methods");
    await navigate(page, "Home");
    expect(await getRanScripts(page)).toEqual(UNKNOWN);
    expect(await page.locator(DIALOG).count()).toBe(1);
    expect(errors).toEqual([]);
  });

  test("starts the app when the HTML arrives in parts", async () => {
    const { errors, page } = await open("/", { inParts: true });

    await page.getByTestId("count").click();
    expect(await page.getByTestId("count").textContent()).toBe("1");
    expect(await getRanScripts(page)).toEqual(UNKNOWN);
    expect(errors).toEqual([]);
    await page.close();
  });

  test("runs the other scripts once after consent", async () => {
    const { errors, page } = await open();

    await page.evaluate(() => window.__answer(true));
    expect((await getRanScripts(page)).toSorted()).toEqual(HOME);

    await navigate(page, "About");
    expect((await getRanScripts(page)).toSorted()).toEqual(ABOUT);
    // It runs in its own place, because a widget can add itself there
    expect(
      await page.locator('head > script[src$="about-marked.js"]').count(),
    ).toBe(0);

    await navigate(page, "Methods");
    expect((await getRanScripts(page)).toSorted()).toEqual(ABOUT);
    expect(errors).toEqual([]);
  });

  test("blocks an iframe until consent, also when the page changes", async () => {
    const { errors, page } = await open();
    const video = page.getByTitle("Video");

    await page.waitForTimeout(400);
    expect(await video.getAttribute("src")).toBeNull();
    await page.evaluate(() => window.__answer(true));
    expect(await video.getAttribute("src")).toContain("video.html");

    await navigate(page, "About");
    expect(await video.count()).toBe(0);
    expect(errors).toEqual([]);
  });

  test("releases what Cookiebot doesn't know", async () => {
    const { errors, page } = await open();
    const unknown = page.locator('iframe[title="Map"], [alt="Photo"], source');
    const getUrls = () =>
      unknown.evaluateAll((elements) =>
        elements.map((element) => element.getAttribute("src")),
      );

    await page.waitForTimeout(400);
    expect(await getUrls()).toEqual([
      "https://tracker.test/unknown.html",
      "https://tracker.test/unknown.png",
      "https://tracker.test/unknown.mp4",
    ]);

    await navigate(page, "About");
    expect(await unknown.count()).toBe(0);
    expect(errors).toEqual([]);
  });

  test("only runs the scripts of an accepted category", async () => {
    const { page } = await open();

    await page.waitForTimeout(400);
    await page.evaluate(() => window.__answer("statistics"));
    await navigate(page, "About");
    await navigate(page, "Home");
    // Every visit adds the script of that page again
    expect([...new Set(await getRanScripts(page))]).toEqual([
      ...UNKNOWN,
      "statistics",
    ]);
    expect(await page.getByTitle("Video").getAttribute("src")).toBeNull();
  });

  test("blocks videos that React changes", async () => {
    const { errors, page } = await open("/videos");
    const twice = page.getByTitle("Twice");
    const getUrls = () =>
      twice.evaluateAll((videos) => videos.map((video) => video.getAttribute("src")));
    const requests: string[] = [];

    page.on("request", (request) => requests.push(request.url()));
    await page.waitForTimeout(400);
    expect(await twice.count()).toBe(2);

    // Changes the URL of two videos, and replaces the marked one
    await page.getByText("Next video").click();
    await page.waitForTimeout(100);
    expect(await getUrls()).toEqual([null, null]);
    expect(requests.join()).not.toContain("tracker.test/twice");

    await page.evaluate(() => window.__answer(true));
    expect(await getUrls()).toEqual(
      Array(2).fill("https://tracker.test/twice2.html"),
    );
    await page.getByText("Next video").click();
    expect(await getUrls()).toEqual(
      Array(2).fill("https://tracker.test/twice3.html"),
    );

    await navigate(page, "About");
    expect(await page.locator("iframe[title]").count()).toBe(0);
    expect(errors).toEqual([]);
  });

  test("keeps working after the language changes", async () => {
    const { errors, page } = await open();

    await page.waitForTimeout(400);
    await switchLanguage(page);
    expect(await page.locator(DIALOG).textContent()).toBe("nl");
    await navigate(page, "About");
    // Next.js builds the whole page again, so Cookiebot can run this one again
    expect([...new Set(await getRanScripts(page))]).toEqual(UNKNOWN);

    await page.evaluate(() => window.__answer(true));
    await navigate(page, "Home");
    await switchLanguage(page);
    await navigate(page, "Methods");
    expect(await getRanScripts(page)).toContain("marked-inline");
    expect(errors).toEqual([]);
  });

  test("works when the banner is there before the app", async () => {
    const { errors, page } = await open("/", { slow: true });

    expect(await page.locator(DIALOG).count()).toBe(1);
    // It has moved to the end for React, but a keyboard has to reach it first
    expect(
      await page.evaluate(() => document.body.firstElementChild?.id),
    ).toBe("CybotCookiebotDialog");
    await page.getByTestId("count").click();
    expect(await page.getByTestId("count").textContent()).toBe("1");
    expect(await getRanScripts(page)).toEqual(UNKNOWN);

    await page.evaluate(() => window.__answer(true));
    expect((await getRanScripts(page)).toSorted()).toEqual(HOME);
    await navigate(page, "About");
    expect((await getRanScripts(page)).toSorted()).toEqual(ABOUT);
    expect(errors).toEqual([]);
  });

  test("works for a returning visitor when the app is slow", async () => {
    const { errors, page } = await open("/", { returning: true, slow: true });

    expect((await getRanScripts(page)).toSorted()).toEqual(HOME);
    await navigate(page, "About");
    expect((await getRanScripts(page)).toSorted()).toEqual(ABOUT);
    expect(errors).toEqual([]);
  });

  test("keeps the other scripts blocked after declining", async () => {
    const { page } = await open();

    await page.evaluate(() => window.__answer(false));
    await navigate(page, "About");

    expect(await getRanScripts(page)).toEqual(UNKNOWN);
    expect(await page.evaluate(() => window.__calls.runScripts)).toBe(0);
  });

  test("runs every script once for a returning visitor", async () => {
    const { errors, page } = await open("/", { returning: true });

    expect((await getRanScripts(page)).toSorted()).toEqual(HOME);

    await navigate(page, "About");
    expect((await getRanScripts(page)).toSorted()).toEqual(ABOUT);
    expect(errors).toEqual([]);
  });
});

describe.each(APPS)("manual blocking in %s", (app) => {
  const { open } = setup(app, { TEST_BLOCKING_MODE: "none" });

  test("only blocks marked scripts until consent", async () => {
    const { page } = await open();
    const ran = await getRanScripts(page);

    expect(ran[0]).toBe("cookiebot");
    expect(ran.slice(1).toSorted()).toEqual([...UNMARKED, "unknown"]);

    await page.evaluate(() => window.__answer(true));
    expect((await getRanScripts(page)).toSorted()).toEqual(HOME);
  });

  test("runs marked scripts on the next page after consent", async () => {
    const { errors, page } = await open();

    await page.evaluate(() => window.__answer(true));
    await navigate(page, "About");
    expect((await getRanScripts(page)).toSorted()).toEqual(ABOUT);

    // Leaves a page with a script that Cookiebot has replaced
    await navigate(page, "Methods");
    expect(errors).toEqual([]);
  });

  test("runs every script once for a returning visitor", async () => {
    const { errors, page } = await open("/", { returning: true });

    expect((await getRanScripts(page)).toSorted()).toEqual(HOME);

    await navigate(page, "About");
    expect((await getRanScripts(page)).toSorted()).toEqual(ABOUT);
    expect(errors).toEqual([]);
  });

  // Cookiebot replaces the last script of this page before React has started
  test("starts with a script that Cookiebot has already replaced", async () => {
    const { errors, page } = await open("/about", { returning: true });

    expect(await page.evaluate(() => window.__ran)).toContain("about-marked");
    expect(errors).toEqual([]);

    await navigate(page, "Home");
    expect(errors).toEqual([]);
  });
});
