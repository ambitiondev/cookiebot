import { injectHead, useNuxtApp, useScript } from "#imports";
import {
  CONSENT_BANNER_URL,
  setBannerCulture,
  type ICookiebotOptions,
} from "@ambitiondev/cookiebot-common";
import { effectScope, watch } from "vue";

import { getCookiebotId } from "./cookiebot-id";
import { buildConsentBannerScriptOptions } from "./script-helper";

interface Banner {
  /**
   * A removed script can't be loaded again. Every time the banner is destroyed
   * this number goes up, so the next banner is a new script.
   */
  generation: number;
  stopFollowingCulture?: () => void;
}

const banners = new WeakMap<object, Banner>();

function getBanner() {
  const nuxtApp = useNuxtApp();
  const banner = banners.get(nuxtApp) ?? { generation: 0 };

  banners.set(nuxtApp, banner);

  return banner;
}

/**
 * Get the consent banner script. The plugin and all composables share the same
 * script, until it's destroyed. The options of the first one are used.
 */
export function useBannerScript(
  getOptions: () => Partial<ICookiebotOptions>,
  trigger: "manual" | "server",
): ReturnType<typeof useScript> {
  const banner = getBanner();
  // Cookiebot adds an ID to its own script tag. Without a key, the tag from
  // the server is no longer recognized after that and gets added twice.
  const key = `cookiebot-${banner.generation}`;

  const script = useScript(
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

  if (import.meta.client) {
    banner.stopFollowingCulture ??= followCulture(
      key,
      () => getOptions().culture,
    );
  }

  return script;
}

export function startNewBannerScript() {
  const banner = getBanner();

  banner.stopFollowingCulture?.();
  banner.stopFollowingCulture = undefined;
  banner.generation++;
}

/**
 * Update the banner when the culture changes, for example because the visitor
 * switches to another locale.
 */
function followCulture(key: string, getCulture: () => string | undefined) {
  const head = injectHead();
  // The banner stays when the component that added it is gone, so this does too
  const scope = effectScope(true);
  let entry: ReturnType<typeof head.push> | undefined;

  scope.run(() => {
    watch(getCulture, (culture) => {
      if (!culture) return;

      // Without this, Nuxt puts the first culture back on the next page
      const input = {
        script: [
          {
            key,
            src: CONSENT_BANNER_URL,
            "data-culture": culture,
            tagDuplicateStrategy: "merge" as const,
          },
        ],
      };

      if (entry) {
        entry.patch(input);
      } else {
        entry = head.push(input);
      }

      setBannerCulture(culture);
    });
  });

  return () => {
    scope.stop();
    entry?.dispose();
  };
}
