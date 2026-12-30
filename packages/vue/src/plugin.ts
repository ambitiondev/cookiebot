// Vendor
import { App } from "vue";

// Common
import {
  watchPage,
  type ICookiebotPluginOptions,
} from "@ambitiondev/cookiebot-common";

const cookieBot = {
  install: (app: App, options: ICookiebotPluginOptions) => {
    app.provide("cookieBotOptions", options || {});
    watchPage();
  },
};

export { cookieBot };
