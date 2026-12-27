import type { ICookiebotPluginOptions } from "@ambitiondev/cookiebot-common";

import { BANNER_ID, VITE_ATTRIBUTE } from "./attributes.js";

let options: Partial<ICookiebotPluginOptions> | undefined;

/**
 * Get the options from the script tag that the Vite plugin has added, so they
 * only have to be set in the Vite config. They are kept, because the tag is gone
 * after the banner is destroyed.
 */
export function getViteOptions() {
  if (options || typeof document === "undefined") return options;

  const script = document.getElementById(BANNER_ID);

  if (!script?.hasAttribute(VITE_ATTRIBUTE)) return undefined;

  const { cbid, type, level, culture, blockingmode, consentmode } =
    script.dataset;

  options = {
    cookiebotId: cbid,
    type,
    level,
    culture,
    blockingMode: blockingmode,
    consentmode: consentmode === "true" ? true : consentmode,
  } as Partial<ICookiebotPluginOptions>;

  return options;
}
