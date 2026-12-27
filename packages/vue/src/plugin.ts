// Vendor
import { App } from "vue";

// Types
import type { ICookiebotPluginOptions } from "@ambitiondev/cookiebot-common";

// Local
import { runScriptsAfterNavigation } from "./router.js";

const cookieBot = {
  install: (app: App, options: ICookiebotPluginOptions) => {
    app.provide("cookieBotOptions", options || {});
    runScriptsAfterNavigation(app);
  },
};

export { cookieBot };
