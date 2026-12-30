// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createApp, h, ref } from "vue";

import { cookieBot } from "../src";

type Hook = () => Promise<void>;

function installPlugin() {
  const afterEachNavigation = vi.fn<(hook: Hook) => void>();
  const provide = vi.fn();
  const app = {
    provide,
    config: {
      globalProperties: { $router: { afterEach: afterEachNavigation } },
    },
  };

  cookieBot.install(app as never, { cookiebotId: "test-id" });
  vi.runAllTimers();

  return {
    provide,
    afterEachNavigation,
    navigate: async () => {
      await afterEachNavigation.mock.calls[0]?.[0]();
      vi.runAllTimers();
    },
  };
}

describe("cookieBot plugin", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    window.Cookiebot = undefined;
  });

  test("runs Cookiebot scripts after router navigation", async () => {
    const runScripts = vi.fn();
    window.Cookiebot = {
      consented: true,
      runScripts,
    } as unknown as typeof window.Cookiebot;

    const { afterEachNavigation, navigate, provide } = installPlugin();

    expect(provide).toHaveBeenCalledWith("cookieBotOptions", {
      cookiebotId: "test-id",
    });
    expect(afterEachNavigation).toHaveBeenCalledTimes(1);

    await navigate();
    expect(runScripts).toHaveBeenCalledTimes(1);
  });

  test("doesn't run scripts after navigation without consent", async () => {
    const runScripts = vi.fn();
    window.Cookiebot = {
      consented: false,
      runScripts,
    } as unknown as typeof window.Cookiebot;

    await installPlugin().navigate();
    expect(runScripts).not.toHaveBeenCalled();
  });

  test("does nothing when Cookiebot runScripts is unavailable", async () => {
    window.Cookiebot = {} as typeof window.Cookiebot;

    await expect(installPlugin().navigate()).resolves.toBeUndefined();
  });

  test("does nothing when Cookiebot is missing on window", async () => {
    // Ensure the "Cookiebot" property is not present at all.
    delete (window as Partial<Window>).Cookiebot;

    await expect(installPlugin().navigate()).resolves.toBeUndefined();
  });

  test("does nothing without a router", () => {
    const app = createApp({ render: () => h("div") });

    cookieBot.install(app, { cookiebotId: "test-id" });
    expect(() => vi.runAllTimers()).not.toThrow();
  });

  test("waits for scripts that the new page adds in a timeout", async () => {
    // Unhead adds the scripts of useHead() like this
    const events: string[] = [];
    const page = ref("home");
    const About = {
      setup() {
        setTimeout(() => events.push("script added"));
        return () => h("p", "About");
      },
    };
    const app = createApp({
      render: () => (page.value === "home" ? h("p", "Home") : h(About)),
    });
    let hook: Hook | undefined;

    window.Cookiebot = {
      consented: true,
      runScripts: () => events.push("runScripts"),
    } as unknown as typeof window.Cookiebot;
    app.config.globalProperties.$router = {
      afterEach: (callback: Hook) => (hook = callback),
    } as never;
    app.use(cookieBot, { cookiebotId: "test-id" });
    app.mount(document.createElement("div"));
    vi.runAllTimers();

    // Vue Router changes the page right before it calls the hook
    page.value = "about";
    await hook?.();
    vi.runAllTimers();

    expect(events).toEqual(["script added", "runScripts"]);
    app.unmount();
  });
});
