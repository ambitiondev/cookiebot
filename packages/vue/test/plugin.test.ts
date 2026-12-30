// @vitest-environment jsdom

import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createApp, h, nextTick, ref, type App } from "vue";

import { cookieBot, useCookiebot } from "../src";

const events: string[] = [];
const isOpen = ref(false);
let app: App;

const Widget = {
  setup() {
    // Unhead adds the scripts of useHead() in a timeout like this
    setTimeout(() => events.push("script added"));
    return () =>
      h("script", { type: "text/plain", "data-cookieconsent": "marketing" });
  },
};

beforeEach(() => {
  events.length = 0;
  isOpen.value = false;
  window.Cookiebot = {
    consented: true,
    runScripts: () => events.push("runScripts"),
  } as unknown as typeof window.Cookiebot;

  app = createApp({
    setup() {
      useCookiebot();
      return () => h("div", isOpen.value ? [h(Widget)] : []);
    },
  });
  app.use(cookieBot, { cookiebotId: "test-id" });
  app.mount(document.body.appendChild(document.createElement("div")));
});

afterEach(() => {
  app.unmount();
  window.Cookiebot = undefined;
});

async function openWidget() {
  isOpen.value = true;
  await nextTick();
  await vi.waitFor(() => expect(events).toContain("script added"));
  await new Promise((resolve) => setTimeout(resolve, 50));
}

test("runs scripts that appear, also without a router", async () => {
  await openWidget();
  expect(events).toEqual(["script added", "runScripts"]);
});

test("doesn't run them without consent", async () => {
  window.Cookiebot = { ...window.Cookiebot, consented: false } as never;
  await openWidget();
  expect(events).toEqual(["script added"]);
});

test("does nothing when Cookiebot isn't there", async () => {
  window.Cookiebot = undefined;
  await openWidget();
  expect(events).toEqual(["script added"]);
});
