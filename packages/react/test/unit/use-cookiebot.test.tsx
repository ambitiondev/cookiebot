import { act, cleanup, render, renderHook } from "@testing-library/react";
import { Activity, StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  ConsentBanner,
  CookieDeclaration,
  useCookiebot,
  type CookiebotSettings,
} from "../../src";

const options = { cookiebotId: "test-id" };
const getBanner = () => document.getElementById("AppCookiebotConsentBanner");
const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
const wait = () => act(() => new Promise((resolve) => setTimeout(resolve)));

const setup = (settings: CookiebotSettings = options) =>
  renderHook((props: CookiebotSettings) => useCookiebot(props), {
    initialProps: settings,
  });

/** Add an open, unanswered banner. Returns the function that shows it again. */
function openBanner() {
  const show = vi.fn();

  window.Cookiebot = { show } as unknown as typeof window.Cookiebot;
  window.CookieConsentDialog = { visible: true };

  return show;
}

beforeEach(() => {
  warn.mockClear();
});

afterEach(async () => {
  cleanup();
  await wait();
  getBanner()?.remove();
  document.body.replaceChildren();
  window.Cookiebot = undefined;
  window.CookieConsentDialog = undefined;
});

describe("useCookiebot", () => {
  test("adds the banner as the first script, and only once", async () => {
    document.head.prepend(document.createElement("script"));

    const { result } = setup({ ...options, blockingMode: "auto", nonce: "abc" });

    await result.current.consentBanner();
    expect(document.head.firstElementChild).toBe(getBanner());
    expect(getBanner()?.nonce).toBe("abc");
    expect(getBanner()?.dataset).toMatchObject({
      blockingmode: "auto",
      cbid: "test-id",
    });
    expect(warn).not.toHaveBeenCalled();

    await result.current.consentBanner();
    expect(document.querySelectorAll("#AppCookiebotConsentBanner")).toHaveLength(1);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("Consent banner already initialized"),
    );
  });

  test("destroys and resets the banner", async () => {
    const { result } = setup();

    await result.current.consentBanner();

    const first = getBanner();

    window.Cookiebot = {} as typeof window.Cookiebot;
    await result.current.resetConsentBanner();
    expect(window.Cookiebot).toBeUndefined();
    expect(getBanner()).not.toBe(first);
    expect(getBanner()?.dataset.cbid).toBe("test-id");

    await result.current.destroyConsentBanner();
    expect(getBanner()).toBeNull();
  });

  test("adds and destroys the declaration in an element or ref", async () => {
    const { result } = setup({ ...options, culture: "en" });
    const element = document.createElement("div");
    const other = document.createElement("div");

    other.innerHTML = "<p>Other content</p>";

    await result.current.cookieDeclaration({ current: element });
    expect(element.querySelector("script")?.dataset.culture).toBe("en");

    await result.current.cookieDeclaration(element);
    expect(warn).toHaveBeenLastCalledWith(
      expect.stringContaining("Consent page already initialized"),
    );

    await result.current.destroyCookieDeclaration(other);
    expect(other.innerHTML).toBe("");
    expect(element.children).toHaveLength(1);

    await result.current.destroyCookieDeclaration({ current: element });
    expect(element.innerHTML).toBe("");
  });

  test("returns the same functions after every render", () => {
    const { rerender, result } = setup();
    const first = result.current;

    rerender({ ...options, culture: "nl" });
    expect(result.current).toBe(first);
  });
});

describe("culture of the banner", () => {
  test("follows the culture, and shows an open banner again", async () => {
    const { rerender, result, unmount } = setup({ ...options, culture: "en" });

    await result.current.consentBanner();
    expect(getBanner()?.dataset.culture).toBe("en");

    const show = openBanner();

    rerender({ ...options, culture: "nl" });
    expect(getBanner()?.dataset.culture).toBe("nl");
    expect(show).toHaveBeenCalledTimes(1);

    unmount();
    expect(getBanner()?.dataset.culture).toBe("nl");
  });

  test("follows the last component that has a culture", async () => {
    const first = setup({ ...options, culture: "en" });
    const second = setup({ ...options, culture: "nl" });

    await first.result.current.consentBanner();
    await second.result.current.consentBanner();
    await setup().result.current.consentBanner();
    expect(getBanner()?.dataset.culture).toBe("nl");

    first.rerender({ ...options, culture: "fr" });
    expect(getBanner()?.dataset.culture).toBe("nl");
    second.rerender({ ...options, culture: "de" });
    expect(getBanner()?.dataset.culture).toBe("de");
  });

  test("doesn't follow <ConsentBanner> while a component has its own", async () => {
    const { rerender } = render(<ConsentBanner {...options} culture="en" />);

    await wait();

    const { result, unmount } = setup({ culture: "de" });

    await result.current.consentBanner();
    rerender(<ConsentBanner {...options} culture="nl" />);
    await wait();
    expect(getBanner()?.dataset.culture).toBe("de");

    unmount();
    rerender(<ConsentBanner {...options} culture="fr" />);
    await wait();
    expect(getBanner()?.dataset.culture).toBe("fr");
  });

  test("keeps following after a reset, and stops after it's destroyed", async () => {
    const { rerender, result } = setup({ ...options, culture: "en" });

    await result.current.consentBanner();
    rerender({ ...options, culture: "nl" });
    await result.current.resetConsentBanner();
    expect(getBanner()?.dataset.culture).toBe("nl");
    rerender({ ...options, culture: "de" });
    expect(getBanner()?.dataset.culture).toBe("de");

    await result.current.destroyConsentBanner();
    await setup({ ...options, culture: "fr" }).result.current.consentBanner();
    rerender({ ...options, culture: "nl" });
    expect(getBanner()?.dataset.culture).toBe("fr");
  });
});

describe("culture of the page", () => {
  beforeEach(() => {
    document.documentElement.lang = "nl-NL";
  });
  afterEach(() => {
    document.documentElement.lang = "";
  });

  test("is followed by the banner and the declaration", async () => {
    const { container } = render(
      <>
        <ConsentBanner {...options} culture="page" />
        <CookieDeclaration />
      </>,
    );
    const getCultures = () => [
      getBanner()?.dataset.culture,
      container.querySelector("script")?.dataset.culture,
    ];

    await wait();
    expect(getCultures()).toEqual(["nl", "nl"]);

    document.documentElement.lang = "de-DE";
    await wait();
    expect(getCultures()).toEqual(["de", "de"]);
  });

  test("is followed again when a component with its own culture is gone", async () => {
    render(<ConsentBanner {...options} culture="page" />);
    await wait();

    const { result, unmount } = setup({ culture: "es" });

    await result.current.consentBanner();
    document.documentElement.lang = "de";
    await wait();
    expect(getBanner()?.dataset.culture).toBe("es");

    unmount();
    expect(getBanner()?.dataset.culture).toBe("de");
  });
});

test("the banner uses the culture of the app when a component has none anymore", async () => {
  render(<ConsentBanner {...options} culture="en" />);
  await wait();

  const { rerender, result } = setup({ culture: "nl" });

  await result.current.consentBanner();
  for (const culture of ["nl", undefined, "de", "fr"]) {
    rerender({ culture });
    expect(getBanner()?.dataset.culture).toBe(culture ?? "en");
  }
});

test("keeps following the culture after <Activity> has hidden the component", async () => {
  let methods!: ReturnType<typeof useCookiebot>;

  function Child({ culture }: { culture: string }) {
    methods = useCookiebot({ ...options, culture });

    return null;
  }

  const show = (culture: string, mode: "hidden" | "visible" = "visible") => (
    <Activity mode={mode}>
      <Child culture={culture} />
    </Activity>
  );
  const { rerender } = render(show("en"));

  await methods.consentBanner();
  rerender(show("en", "hidden"));
  rerender(show("en"));
  rerender(show("nl"));
  expect(getBanner()?.dataset.culture).toBe("nl");

  await methods.destroyConsentBanner();
  await setup({ ...options, culture: "fr" }).result.current.consentBanner();
  rerender(show("nl", "hidden"));
  rerender(show("nl"));
  expect(getBanner()?.dataset.culture).toBe("fr");
});

test("shows the declaration with only its own ID", async () => {
  const { container } = render(<CookieDeclaration cookiebotId="own-id" />);

  await wait();
  expect(container.querySelector("script")?.src).toContain("/own-id/cd.js");
});

describe("<ConsentBanner> without server-side rendering", () => {
  test("adds the banner once, also in strict mode", async () => {
    const { rerender, unmount } = render(
      <StrictMode>
        <ConsentBanner {...options} culture="en" />
      </StrictMode>,
    );

    await wait();
    expect(getBanner()?.dataset).toMatchObject({ cbid: "test-id", culture: "en" });

    const show = openBanner();

    rerender(
      <StrictMode>
        <ConsentBanner {...options} culture="nl" />
      </StrictMode>,
    );
    await wait();
    expect(getBanner()?.dataset.culture).toBe("nl");
    expect(show).toHaveBeenCalledTimes(1);
    expect(warn).not.toHaveBeenCalled();

    unmount();
    expect(getBanner()).not.toBeNull();
  });

  test("keeps the nonce after a reset", async () => {
    render(<ConsentBanner {...options} nonce="abc" />);
    await wait();
    expect(getBanner()?.nonce).toBe("abc");

    await setup({}).result.current.resetConsentBanner();
    expect(getBanner()?.nonce).toBe("abc");
  });

  test("doesn't add a destroyed banner when the culture changes", async () => {
    const { rerender } = render(<ConsentBanner {...options} culture="en" />);

    await wait();
    await setup({}).result.current.destroyConsentBanner();
    rerender(<ConsentBanner {...options} culture="nl" />);
    await wait();
    expect(getBanner()).toBeNull();
  });

  test("loads the declaration once in strict mode, also before the banner", async () => {
    const { container } = render(
      <StrictMode>
        <CookieDeclaration />
        <ConsentBanner {...options} />
      </StrictMode>,
    );

    await wait();
    expect(container.querySelectorAll("script")).toHaveLength(1);
    expect(warn).not.toHaveBeenCalled();
  });

  test("shares its options with other components", async () => {
    const { container, rerender } = render(
      <>
        <ConsentBanner {...options} culture="en" level="strict" />
        <CookieDeclaration className="cookies" />
      </>,
    );
    const getDeclaration = () => container.querySelector("script");

    await wait();
    expect(getDeclaration()?.src).toContain("/test-id/cd.js");
    expect(getDeclaration()?.dataset).toMatchObject({
      culture: "en",
      level: "strict",
    });
    expect(container.firstElementChild?.className).toBe("cookies");

    rerender(
      <>
        <ConsentBanner {...options} culture="nl" level="strict" />
        <CookieDeclaration className="cookies" culture="nl" />
      </>,
    );
    await wait();
    expect(getDeclaration()?.dataset.culture).toBe("nl");
    expect(warn).not.toHaveBeenCalled();
  });
});
