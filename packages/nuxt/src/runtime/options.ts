import type { useNuxtApp } from "#imports";
import { unref, type MaybeRef } from "vue";
import {
  mergeOptions,
  type ICookiebotScriptOptions,
} from "@ambitiondev/cookiebot-common";

import {
  blockingMode,
  consentmode,
  culture,
  level,
  type,
} from "#cookiebot-options";

/** Options for `useCookiebot()`, which override those in your Nuxt config */
export interface CookiebotSettings
  extends Omit<ICookiebotScriptOptions, "cookiebotId" | "culture"> {
  /**
   * The language of Cookiebot, like `nl`, instead of the locale of i18n. The
   * consent banner follows it when you pass a ref. Use `page` to follow the
   * language of your page, which is the `lang` of your `<html>` tag.
   */
  culture?: MaybeRef<string | undefined>;
}

/**
 * Get the options for Cookiebot. The locale of i18n is only used when no
 * culture has been set.
 *
 * @param nuxtApp - The app, which has the locale
 * @param settings - Options of one component, which take precedence
 * @returns One object with all options
 */
export function getOptions(
  nuxtApp: ReturnType<typeof useNuxtApp>,
  settings?: CookiebotSettings,
) {
  return mergeOptions(
    // @ts-expect-error - cannot determine if i18n is installed
    { culture: nuxtApp.$i18n?.locale?.value as string | undefined },
    { blockingMode, consentmode, culture, level, type },
    { ...settings, culture: unref(settings?.culture) },
  );
}
