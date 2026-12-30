// Vendor
import { App } from "vue";

// Common
import {
  runNewScripts,
  type ICookiebotPluginOptions,
} from "@ambitiondev/cookiebot-common";

const cookieBot = {
  install: (app: App, options: ICookiebotPluginOptions) => {
    app.provide("cookieBotOptions", options || {});
    runNewScripts();
  },
};

export { cookieBot };
