import type { useNuxtApp } from "#imports";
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

/**
 * Get the options for Cookiebot. The locale of i18n is only used when no
 * culture has been set.
 */
export function getOptions(
  { $i18n }: ReturnType<typeof useNuxtApp>,
  settings?: Partial<ICookiebotOptions>,
) {
  return mergeOptions(
    // @ts-expect-error - cannot determine if i18n is installed
    { culture: $i18n?.locale?.value as string | undefined },
    { blockingMode, consentmode, culture, level, type },
    settings,
  );
}
