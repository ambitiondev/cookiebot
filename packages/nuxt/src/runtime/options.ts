import type { useNuxtApp } from "#imports";
import { unref, type MaybeRef } from "vue";
import {
  mergeOptions,
  type ICookiebotOptions,
} from "@ambitiondev/cookiebot-common";

import {
  blockingMode,
  consentmode,
  culture,
  level,
  type,
} from "#cookiebot-options";

export interface CookiebotSettings
  extends Omit<Partial<ICookiebotOptions>, "culture"> {
  /**
   * Sets the language for the Cookiebot implementation, instead of the locale of
   * i18n. The consent banner follows it when you pass a ref.
   */
  culture?: MaybeRef<string | undefined>;
}

/**
 * Get the options for Cookiebot. The locale of i18n is only used when no
 * culture has been set.
 */
export function getOptions(
  { $i18n }: ReturnType<typeof useNuxtApp>,
  settings?: CookiebotSettings,
) {
  return mergeOptions(
    // @ts-expect-error - cannot determine if i18n is installed
    { culture: $i18n?.locale?.value as string | undefined },
    { blockingMode, consentmode, culture, level, type },
    { ...settings, culture: unref(settings?.culture) },
  );
}
