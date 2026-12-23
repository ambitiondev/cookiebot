import { useRuntimeConfig } from "#imports";
import {
  cookiebotId,
  useRuntimeConfig as isRuntimeConfigEnabled,
} from "#cookiebot-options";

/**
 * Get the Cookiebot ID. The runtime config is read here instead of during the
 * build, so the ID can still be changed when the server starts.
 */
export function getCookiebotId(): string {
  return isRuntimeConfigEnabled
    ? ((useRuntimeConfig().public.cookiebotId as string | undefined) ?? "")
    : cookiebotId;
}
