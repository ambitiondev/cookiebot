import { useNuxtApp, useScript } from "#imports";

import { getCookiebotId } from "./cookiebot-id";
import {
  buildConsentBannerScriptOptions,
  type CookiebotConsentBannerDataOptions,
} from "./script-helper";

// A removed script can't be loaded again. Every time the banner is destroyed
// this number goes up, so the next banner is a new script.
const generations = new WeakMap<object, number>();

/**
 * Get the consent banner script. The plugin and all composables share the same
 * script, until it's destroyed.
 */
export function useBannerScript(
  options: CookiebotConsentBannerDataOptions,
  trigger: "manual" | "server",
): ReturnType<typeof useScript> {
  const generation = generations.get(useNuxtApp()) ?? 0;

  return useScript(
    {
      ...buildConsentBannerScriptOptions(getCookiebotId(), options),
      // Cookiebot adds an ID to its own script tag. Without a key, the tag from
      // the server is no longer recognized after that and gets added twice.
      key: `cookiebot-${generation}`,
      // Cookiebot can only block scripts that run after it. So it has to be the
      // first tag, and the browser has to wait for it.
      tagPriority: -1000,
      async: false,
      defer: false,
    },
    { trigger },
  );
}

export function startNewBannerScript() {
  const nuxtApp = useNuxtApp();

  generations.set(nuxtApp, (generations.get(nuxtApp) ?? 0) + 1);
}
