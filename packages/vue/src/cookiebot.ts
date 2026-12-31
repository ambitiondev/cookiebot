// Vendor
import {
  createCookiebot,
  getHtmlBannerOptions,
  mergeOptions,
  watchPage,
  type ICookiebotMethods,
  type ICookiebotScriptOptions,
} from "@ambitiondev/cookiebot-common";
import { inject, unref, warn, type MaybeRef } from "vue";

// Local
import { followCulture, stopFollowingCulture } from "./culture.js";

/** Options for `useCookiebot()`, which override those of the Vite plugin and `app.use()` */
export interface CookiebotSettings
  extends Omit<ICookiebotScriptOptions, "cookiebotId" | "culture"> {
  /**
   * The language of Cookiebot, like `nl`. The consent banner follows it when you
   * pass a ref, like the `locale` of vue-i18n. Use `page` to follow the language
   * of your page, which is the `lang` of your `<html>` tag.
   */
  culture?: MaybeRef<string | undefined>;
}

/**
 * Composable to show and change the consent banner and the cookie declaration.
 * Call it in the `setup` of a component. It uses the options of the Vite plugin
 * (`@ambitiondev/vite-cookiebot`) or `app.use(cookieBot)`.
 *
 * @param settings - Options for this component only
 * @returns Methods for the banner and the declaration
 * @see https://vue-nuxt-cookiebot.netlify.app/api/composable
 *
 * @example
 * ```ts
 * const declaration = useTemplateRef("declaration");
 * const { cookieDeclaration, renew } = useCookiebot();
 *
 * onMounted(() => cookieDeclaration(declaration));
 * ```
 */
export function useCookiebot(
  settings?: CookiebotSettings,
): ICookiebotMethods<MaybeRef<HTMLElement | null>> {
  const pluginOptions = inject<ICookiebotScriptOptions>(
    "cookieBotOptions",
    {},
  );
  const viteOptions = getHtmlBannerOptions();

  /** Later ones take precedence. A ref can have changed, so read them every time. */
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

  const methods: ReturnType<typeof useCookiebot> = {
    async consentBanner() {
      cookiebot.addBanner();
      if (settings?.culture) await followCulture(() => getOptions().culture);
    },
    async cookieDeclaration(target) {
      cookiebot.addDeclaration(unref(target));
    },
    async destroyConsentBanner() {
      stopFollowingCulture();
      cookiebot.removeBanner();
    },
    async destroyCookieDeclaration(target) {
      cookiebot.removeDeclaration(unref(target));
    },
    renew: cookiebot.renew,
    async resetConsentBanner() {
      await methods.destroyConsentBanner();
      await methods.consentBanner();
    },
  };

  return methods;
}
