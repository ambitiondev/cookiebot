// @vitest-environment node

import { describe, expect, test } from "vitest";
import { createSSRApp, defineComponent, h } from "vue";
import { renderToString } from "vue/server-renderer";

import { cookieBot, useCookiebot, useCookiebotConsent } from "../src";

describe("server-side rendering", () => {
  test("renders an app that uses the plugin and composable", async () => {
    const App = defineComponent({
      setup() {
        const { consentBanner } = useCookiebot();

        return () => h("button", { onClick: consentBanner }, "Show banner");
      },
    });
    const app = createSSRApp(App);

    app.use(cookieBot, { cookiebotId: "test-id" });

    expect(await renderToString(app)).toBe("<button>Show banner</button>");
  });

  test("only allows necessary cookies in a plugin", () => {
    expect(useCookiebotConsent().value).toEqual({
      necessary: true,
      preferences: false,
      statistics: false,
      marketing: false,
      hasResponse: false,
    });
  });
});
