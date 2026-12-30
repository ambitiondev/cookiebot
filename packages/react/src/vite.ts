import {
  createVitePlugin,
  type ICookiebotPluginOptions,
} from "@ambitiondev/cookiebot-common";

/**
 * Add Cookiebot to the HTML as the very first script, so it can block the
 * other scripts in the HTML as well.
 */
export const cookiebot = (options: ICookiebotPluginOptions) =>
  createVitePlugin("react-cookiebot", options);
