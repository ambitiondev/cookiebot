// Vendor
import {
  createCookiebot,
  getHtmlBannerOptions,
  mergeOptions,
  watchPage,
  type ICookiebotPluginOptions,
  type ICookiebotOptions,
} from "@ambitiondev/cookiebot-common";
import { inject, unref, warn, type MaybeRef } from "vue";

// Local
import { followCulture, stopFollowingCulture } from "./culture.js";

export interface CookiebotSettings
  extends Omit<Partial<ICookiebotOptions>, "culture"> {
  /**
   * The language of Cookiebot, like `nl`. The consent banner follows it when you
   * pass a ref, like the `locale` of vue-i18n. Use `page` to follow the language
   * of your page, which is the `lang` of your `<html>` tag.
   */
  culture?: MaybeRef<string | undefined>;
}

export function useCookiebot(settings?: CookiebotSettings) {
  const pluginOptions = inject<Partial<ICookiebotPluginOptions>>(
    "cookieBotOptions",
    {},
  );
  const viteOptions = getHtmlBannerOptions();

  function getOptions() {
    return mergeOptions(viteOptions, pluginOptions, {
      ...settings,
      culture: unref(settings?.culture),
    });
  }

  // With the Vite plugin, app.use() isn't needed. So do its work here.
  if (viteOptions) watchPage();

  if (typeof getOptions().cookiebotId === "undefined") {
    warn(
      "No settings have been found. Did you forget to add the Vite plugin, or to instantiate the plugin in your app definition (app.use(...))?",
    );
  }

  const cookiebot = createCookiebot({ getOptions, warn });

  async function consentBanner() {
    cookiebot.addBanner();
    await followCulture(settings?.culture);
  }

  async function cookieDeclaration(ref: MaybeRef<HTMLElement | null>) {
    cookiebot.addDeclaration(unref(ref));
  }

  async function destroyConsentBanner() {
    stopFollowingCulture();
    cookiebot.removeBanner();
  }

  async function destroyCookieDeclaration(ref: MaybeRef<HTMLElement | null>) {
    cookiebot.removeDeclaration(unref(ref));
  }

  async function resetConsentBanner() {
    await destroyConsentBanner();
    await consentBanner();
  }

  return {
    consentBanner,
    cookieDeclaration,
    destroyConsentBanner,
    destroyCookieDeclaration,
    renew: cookiebot.renew,
    resetConsentBanner,
  };
}
