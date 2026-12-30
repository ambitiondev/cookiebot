// Types
import type { useScript } from "#imports";

// utils
import {
  CONSENT_BANNER_URL,
  getBannerAttributes,
  type ICookiebotOptions,
} from "@ambitiondev/cookiebot-common";

type UseScriptInput = Exclude<Parameters<typeof useScript>[0], string>;

export type BuildConsentBannerScriptOptions = UseScriptInput & {
  [key: string]: string | null | undefined;
};

export const buildConsentBannerScriptOptions = (
  cookiebotId: string,
  options: Partial<ICookiebotOptions> = {},
): BuildConsentBannerScriptOptions => ({
  src: CONSENT_BANNER_URL,
  ...getBannerAttributes({ ...options, cookiebotId }),
  crossorigin: undefined,
  referrerpolicy: undefined,
});
