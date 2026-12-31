import { act, cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";

import { ConsentBanner, useCookiebot } from "../../src";

const getBanners = () =>
  document.querySelectorAll("#AppCookiebotConsentBanner");
const wait = () => act(() => new Promise((resolve) => setTimeout(resolve)));
let methods: ReturnType<typeof useCookiebot>;

function App() {
  methods = useCookiebot();

  return <ConsentBanner cookiebotId="test-id" />;
}

/** Let React take over the HTML of the server */
async function hydrate(element = <App />) {
  document.head.innerHTML = renderToString(element);

  const [banner] = getBanners();
  const app = render(element, { container: document.head, hydrate: true });

  await wait();

  return { ...app, banner };
}

afterEach(() => {
  cleanup();
  document.head.replaceChildren();
  window.Cookiebot = undefined;
  window.CookieConsentDialog = undefined;
});

describe("banner in the HTML of the server", () => {
  test("uses the banner that's already there", async () => {
    const { banner } = await hydrate();

    expect([...getBanners()]).toEqual([banner]);
  });

  test("keeps the banner when React removes the layout", async () => {
    const { banner, unmount } = await hydrate();

    unmount();
    await wait();
    expect([...getBanners()]).toEqual([banner]);
  });

  test("warns without an ID", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    // The options are read once, so this needs a fresh copy
    vi.resetModules();

    const { ConsentBanner } = await import("../../src");

    await hydrate(<ConsentBanner cookiebotId="" />);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("No Cookiebot ID found"),
    );
    warn.mockRestore();
  });

  // React clears the page when it can't use the HTML of the server
  test("shows an open banner again when it's gone", async () => {
    const show = vi.fn();

    window.Cookiebot = { show } as unknown as typeof window.Cookiebot;
    window.CookieConsentDialog = { visible: true };
    await hydrate();
    expect(show).toHaveBeenCalledOnce();
  });

  test("doesn't bring back a banner that was destroyed", async () => {
    const { unmount } = await hydrate();

    await methods.destroyConsentBanner();
    unmount();
    await wait();
    expect(getBanners()).toHaveLength(0);
  });
});
