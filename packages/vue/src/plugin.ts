// Vendor
import { App } from "vue";

// Common
import {
  watchPage,
  type ICookiebotPluginOptions,
  type ICookiebotScriptOptions,
} from "@ambitiondev/cookiebot-common";

/**
 * Vue plugin that sets the options for every `useCookiebot()`. It doesn't show the
 * banner, so call `consentBanner()` in your root component.
 *
 * You don't need this if you use Vite. Use `@ambitiondev/vite-cookiebot` then,
 * which shows the banner itself and can also block the scripts in your HTML.
 *
 * @see https://vue-nuxt-cookiebot.netlify.app/vue/installation
 *
 * @example
 * ```ts
 * createApp(App).use(cookieBot, { cookiebotId: "YOUR_COOKIEBOT_ID" });
 * ```
 */
const cookieBot = {
  /** Called by `app.use()`, with your Cookiebot ID and other options */
  install: (
    app: App,
    options: ICookiebotPluginOptions & Pick<ICookiebotScriptOptions, "nonce">,
  ) => {
    app.provide("cookieBotOptions", options || {});
    watchPage();
  },
};

export { cookieBot };
