// Types
import type { useScript } from "#imports";

// utils
import {
  CONSENT_BANNER_URL,
  getBannerAttributes,
  type ICookiebotScriptOptions,
} from "@ambitiondev/cookiebot-common";

type UseScriptInput = Exclude<Parameters<typeof useScript>[0], string>;

/** Everything that `useScript()` needs to load Cookiebot */
export type BuildConsentBannerScriptOptions = UseScriptInput & {
  [key: string]: string | null | undefined;
};

/**
 * Get the script tag of the consent banner, for `useScript()`.
 *
 * @param cookiebotId - Your Cookiebot ID
 * @param options - Options of Cookiebot
 */
export const buildConsentBannerScriptOptions = (
  cookiebotId: string,
  options: ICookiebotScriptOptions = {},
): BuildConsentBannerScriptOptions => ({
  src: CONSENT_BANNER_URL,
  ...getBannerAttributes({ ...options, cookiebotId }),
  crossorigin: undefined,
  referrerpolicy: undefined,
});
