import { act, render } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";

import { useCookiebotConsent } from "../../src";

const answer = (statistics: boolean) => {
  window.Cookiebot = {
    hasResponse: true,
    consent: {
      necessary: true,
      preferences: false,
      statistics,
      marketing: false,
    },
  } as typeof window.Cookiebot;
  window.dispatchEvent(new Event("CookiebotOnConsentReady"));
};

function Statistics() {
  const { hasResponse, statistics } = useCookiebotConsent();

  return `${hasResponse} ${statistics}`;
}

afterEach(() => {
  document.body.replaceChildren();
});

test("follows the consent of the visitor", () => {
  const { container, unmount } = render(<Statistics />);

  expect(container.textContent).toBe("false false");
  act(() => answer(true));
  expect(container.textContent).toBe("true true");
  act(() => answer(false));
  expect(container.textContent).toBe("true false");
  unmount();
});

test("hydrates without errors when the visitor has already answered", async () => {
  const onRecoverableError = vi.fn();
  const container = document.createElement("div");

  answer(true);
  container.innerHTML = renderToString(<Statistics />);
  expect(container.textContent).toBe("false false");

  const root = await act(() =>
    hydrateRoot(container, <Statistics />, { onRecoverableError }),
  );

  expect(container.textContent).toBe("true true");
  expect(onRecoverableError).not.toHaveBeenCalled();
  act(() => root.unmount());
});
