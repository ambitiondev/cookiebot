// @vitest-environment jsdom

import { mount } from "@vue/test-utils";
import { expect, test, vi } from "vitest";
import {
  createSSRApp,
  defineComponent,
  effectScope,
  h,
  nextTick,
} from "vue";
import { renderToString } from "vue/server-renderer";

import { useCookiebotConsent } from "../src";

const answer = async (statistics: boolean) => {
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
  await nextTick();
};

const Statistics = defineComponent({
  setup() {
    const consent = useCookiebotConsent();

    return () =>
      h("p", `${consent.value.hasResponse} ${consent.value.statistics}`);
  },
});

test("follows the consent of the visitor until the component is gone", async () => {
  const removeListener = vi.spyOn(window, "removeEventListener");
  const wrapper = mount(Statistics);

  expect(wrapper.text()).toBe("false false");
  await answer(true);
  expect(wrapper.text()).toBe("true true");
  await answer(false);
  expect(wrapper.text()).toBe("true false");

  wrapper.unmount();
  expect(removeListener).toHaveBeenCalledWith(
    "CookiebotOnConsentReady",
    expect.any(Function),
  );
});

test("hydrates without warnings when the visitor has already answered", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const container = document.createElement("div");

  await answer(true);
  container.innerHTML = await renderToString(createSSRApp(Statistics));
  expect(container.textContent).toBe("false false");

  const app = createSSRApp(Statistics);

  app.mount(container);
  await nextTick();
  expect(container.textContent).toBe("true true");
  expect(warn).not.toHaveBeenCalled();
  app.unmount();
});

test("works outside a component, until its scope is stopped", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const scope = effectScope();

  await answer(true);

  const consent = scope.run(useCookiebotConsent);

  expect(consent?.value.statistics).toBe(true);
  await answer(false);
  expect(consent?.value.statistics).toBe(false);

  scope.stop();
  await answer(true);
  expect(consent?.value.statistics).toBe(false);
  expect(warn).not.toHaveBeenCalled();
});
