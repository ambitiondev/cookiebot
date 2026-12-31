import { injectHead, useNuxtApp, useScript } from "#imports";
import {
  CONSENT_BANNER_URL,
  getPageCulture,
  PAGE_CULTURE,
  PAGE_CULTURE_ATTRIBUTE,
  setBannerCulture,
  type ICookiebotScriptOptions,
} from "@ambitiondev/cookiebot-common";
import { effectScope, onScopeDispose, watch, type EffectScope } from "vue";

import { getCookiebotId } from "./cookiebot-id";
import { buildConsentBannerScriptOptions } from "./script-helper";

interface Banner {
  /**
   * A removed script can't be loaded again. Every time the banner is destroyed
   * this number goes up, so the next banner is a new script.
   */
  generation: number;
  /** Follows the culture. Not tied to a component, because the banner isn't. */
  scope?: EffectScope;
}

const banners = new WeakMap<object, Banner>();

/** Get the state of the banner of this app. The server has several apps at once. */
function getBanner() {
  const nuxtApp = useNuxtApp();
  const banner = banners.get(nuxtApp) ?? { generation: 0 };

  banners.set(nuxtApp, banner);

  return banner;
}

/**
 * Get the consent banner script. The plugin and all composables share the same
 * script, until it's destroyed. The options of the first one are used, except for
 * the culture: there, the last composable with its own culture is used.
 *
 * @param getOptions - Gets the current options, because the culture can change
 * @param trigger - `server` puts the script in the HTML, `manual` waits for `load()`
 * @param hasOwnCulture - Whether the banner has to follow this culture from now on
 * @returns The script, with methods to load and remove it
 */
export function useBannerScript(
  getOptions: () => ICookiebotScriptOptions,
  trigger: "manual" | "server",
  hasOwnCulture = false,
): ReturnType<typeof useScript> {
  const banner = getBanner();
  // Cookiebot adds an ID to its own script tag. Without a key, the tag from
  // the server is no longer recognized after that and gets added twice.
  const key = `cookiebot-${banner.generation}`;

  if (import.meta.client && (hasOwnCulture || !banner.scope)) {
    const head = injectHead();

    banner.scope?.stop();
    banner.scope = effectScope(true);
    banner.scope.run(() => {
      // Without this, Nuxt puts the first culture back on the next page
      const entry = head.push({});

      onScopeDispose(entry.dispose);
      watch(
        () => getOptions().culture,
        (culture) => {
          if (!culture) return;

          const usesPage = culture === PAGE_CULTURE;

          entry.patch({
            script: [
              {
                key,
                src: CONSENT_BANNER_URL,
                "data-culture": usesPage ? getPageCulture() : culture,
                [PAGE_CULTURE_ATTRIBUTE]: String(usesPage),
                tagDuplicateStrategy: "merge",
              },
            ],
          });
          setBannerCulture(culture);
        },
        // The banner can already have another culture
        { immediate: hasOwnCulture },
      );
    });
  }

  return useScript(
    {
      ...buildConsentBannerScriptOptions(getCookiebotId(), getOptions()),
      key,
      // Cookiebot can only block scripts that run after it. So it has to be the
      // first tag, and the browser has to wait for it.
      tagPriority: -1000,
      async: false,
      defer: false,
    },
    { trigger },
  );
}

/** Use a new script for the next banner, after this one is destroyed */
export function startNewBannerScript() {
  const banner = getBanner();

  banner.scope?.stop();
  banner.scope = undefined;
  banner.generation++;
}
