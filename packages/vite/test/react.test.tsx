import { cleanup, render } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import type { CookiebotSettings } from "../../react/src";
import { cookiebot } from "../src";

type Methods = ReturnType<typeof import("../../react/src").useCookiebot>;

const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
const getBanner = () => document.getElementById("AppCookiebotConsentBanner");

/** Render a component that uses the hook. The options are only read once, so
 * every test needs a fresh copy of the package. */
async function setup(settings?: CookiebotSettings, showBanner = false) {
  vi.resetModules();

  const { CookieDeclaration, useCookiebot } = await import("../../react/src");
  let methods!: Methods;

  function App(props: CookiebotSettings) {
    methods = useCookiebot(props);

    const { consentBanner } = methods;

    useEffect(() => {
      if (showBanner) consentBanner();
    }, [consentBanner]);

    return null;
  }

  const { rerender } = render(<App {...settings} />);

  return {
    CookieDeclaration,
    methods,
    update: (newSettings: CookiebotSettings) =>
      rerender(<App {...newSettings} />),
  };
}

beforeEach(() => {
  warn.mockClear();

  // Add the tag in the same way as Vite does
  const [{ attrs }] = cookiebot({
    cookiebotId: "vite-id",
    blockingMode: "auto",
    consentmode: true,
    culture: "en",
    level: "strict",
    type: "optin",
  }).transformIndexHtml.handler("", {}).tags;
  const script = document.createElement("script");

  for (const [name, value] of Object.entries(attrs)) {
    script.setAttribute(name, value === true ? "" : String(value));
  }
  document.head.prepend(script);
});

afterEach(() => {
  cleanup();
  document.head.replaceChildren();
  window.Cookiebot = undefined;
});

describe("options from the Vite plugin", () => {
  // The other tests leave a watcher behind, so this has to be the first one
  test("let Cookiebot run the scripts of the next page", async () => {
    const runScripts = vi.fn();

    await setup();
    window.Cookiebot = {
      consented: true,
      runScripts,
    } as unknown as typeof window.Cookiebot;
    expect(runScripts).not.toHaveBeenCalled();
    render(<script type="text/plain" data-cookieconsent="marketing" />);
    await vi.waitFor(() => expect(runScripts).toHaveBeenCalled());
  });

  test("are used by the declaration", async () => {
    const { CookieDeclaration } = await setup();
    const { container } = render(<CookieDeclaration />);

    await vi.waitFor(() =>
      expect(container.querySelector("script")?.src).toBe(
        "https://consent.cookiebot.com/vite-id/cd.js",
      ),
    );
    expect(container.querySelector("script")?.dataset).toMatchObject({
      blockingmode: "auto",
      consentmode: "true",
      culture: "en",
      level: "strict",
      type: "optin",
    });
    expect(warn).not.toHaveBeenCalled();
  });

  test("are kept after the banner is reset or destroyed", async () => {
    const { methods } = await setup();

    await methods.resetConsentBanner();
    expect(getBanner()?.dataset).toMatchObject({
      cbid: "vite-id",
      blockingmode: "auto",
      culture: "en",
    });

    await methods.destroyConsentBanner();
    await methods.consentBanner();
    expect(getBanner()?.dataset.cbid).toBe("vite-id");
    expect(warn).not.toHaveBeenCalled();
  });

  test.each([
    { culture: "nl", expected: "nl" },
    { culture: undefined, expected: "en" },
  ])("can be overridden with $culture", async ({ culture, expected }) => {
    const { methods } = await setup({ culture });
    const element = document.createElement("div");

    await methods.cookieDeclaration(element);
    expect(element.querySelector("script")?.dataset).toMatchObject({
      blockingmode: "auto",
      culture: expected,
    });
  });

  test("follow the culture of the app without a second banner", async () => {
    const { update } = await setup({ culture: "nl" }, true);

    expect(getBanner()?.dataset.culture).toBe("nl");
    update({ culture: "de" });
    expect(getBanner()?.dataset.culture).toBe("de");
    expect(document.querySelectorAll('script[src$="/uc.js"]')).toHaveLength(1);
    expect(warn).not.toHaveBeenCalled();
  });
});
