// Types
import type { useScript } from "#imports";
import type { ICookiebotOptions } from "@ambitiondev/cookiebot-common";

// utils
import { CONSENT_BANNER_URL } from "@ambitiondev/cookiebot-common";

type UseScriptInput = Exclude<Parameters<typeof useScript>[0], string>;

export type BuildConsentBannerScriptOptions = UseScriptInput & {
  [key: string]: string | null | undefined;
};

export type CookiebotConsentBannerDataOptions = Partial<
  Pick<
    ICookiebotOptions,
    "type" | "level" | "culture" | "blockingMode" | "consentmode"
  >
>;

export const buildConsentBannerScriptOptions = (
  cookiebotId: string,
  options: CookiebotConsentBannerDataOptions = {},
): BuildConsentBannerScriptOptions => ({
  src: CONSENT_BANNER_URL,
  "data-cbid": cookiebotId,
  "data-type": options.type,
  "data-level": options.level,
  "data-culture": options.culture,
  "data-blockingmode": options.blockingMode,
  // Also block scripts that are added by JavaScript, like those of the next page
  "data-autoblock-injected-scripts":
    options.blockingMode === "auto" ? "true" : undefined,
  "data-consentmode":
    options.consentmode === false ||
    (typeof options.consentmode === "string" &&
      options.consentmode === "disabled")
      ? "disabled"
      : options.consentmode === true
        ? "true"
        : undefined,
  crossorigin: undefined,
  fetchpriority: "high",
  referrerpolicy: undefined,
});
