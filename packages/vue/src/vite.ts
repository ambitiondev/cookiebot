import {
  CONSENT_BANNER_URL,
  getBannerAttributes,
  ignoreAppScripts,
  type ICookiebotPluginOptions,
} from "@ambitiondev/cookiebot-common";

import { BANNER_ID, VITE_ATTRIBUTE } from "./attributes.js";

// Vite accepts this as a plugin. Its own types aren't used here, so projects
// without Vite don't need to install it.
interface CookiebotVitePlugin {
  name: string;
  configResolved: (config: {
    logger: { warn: (message: string) => void };
  }) => void;
  transformIndexHtml: {
    order: "post";
    handler: (
      html: string,
      context: { bundle?: Record<string, unknown> },
    ) => {
      html: string;
      tags: {
        tag: string;
        attrs: Record<string, string | boolean>;
        injectTo: "head-prepend";
      }[];
    };
  };
}

/**
 * Whether a script tag belongs to the app itself. A build knows which files it
 * has created. The dev server serves every module of the app from its own host.
 */
function isAppScript(attributes: string, bundle?: Record<string, unknown>) {
  const src = /\ssrc=["']([^"']+)["']/.exec(attributes)?.[1];

  if (!src || !/\stype=["']module["']/.test(attributes)) return false;

  return bundle
    ? Object.keys(bundle).some((file) => src.endsWith(file))
    : !/^(https?:)?\/\//.test(src);
}

/**
 * Add Cookiebot to the HTML as the very first script, so it can block the
 * other scripts in the HTML as well.
 */
export function cookiebot(
  options: ICookiebotPluginOptions,
): CookiebotVitePlugin {
  return {
    name: "vue-cookiebot",
    configResolved({ logger }) {
      if (!options.cookiebotId) {
        logger.warn(
          "[vue-cookiebot] No Cookiebot ID found. Please set a valid ID in your Vite config.",
        );
      }
    },
    transformIndexHtml: {
      // After all other plugins, so none of them can put a script before it
      order: "post",
      handler: (html, { bundle }) => ({
        html: ignoreAppScripts(html, (attributes) =>
          isAppScript(attributes, bundle),
        ),
        tags: [
          {
            tag: "script",
            attrs: {
              id: BANNER_ID,
              ...getBannerAttributes(options),
              src: CONSENT_BANNER_URL,
              [VITE_ATTRIBUTE]: true,
            },
            injectTo: "head-prepend",
          },
        ],
      }),
    },
  };
}
