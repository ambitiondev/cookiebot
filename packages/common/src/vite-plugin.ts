import { getBannerAttributes } from "./attributes.js";
import { BANNER_ID, HTML_BANNER_ATTRIBUTE } from "./banner.js";
import { getCulture, PAGE_CULTURE } from "./page-culture.js";
import { ignoreAppScripts } from "./script.js";
import type { ICookiebotPluginOptions } from "./types.js";
import { CONSENT_BANNER_URL } from "./urls.js";

// Vite accepts this as a plugin. Its own types aren't used here, so projects
// without Vite don't need to install it.
export interface CookiebotVitePlugin {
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
 * has created. The dev server serves every module of the app from its own host,
 * and only plugins add inline modules there, like the one for React.
 */
function isAppScript(attributes: string, bundle?: Record<string, unknown>) {
  const src = /\ssrc=["']([^"']+)["']/.exec(attributes)?.[1];

  if (!/\stype=["']module["']/.test(attributes)) return false;

  return bundle
    ? Object.keys(bundle).some((file) => src?.endsWith(file))
    : !src || !/^(https?:)?\/\//.test(src);
}

/** The language of the page, for `culture: "page"` */
function getHtmlCulture(html: string) {
  const language = /<html\b[^>]*?\slang=["']?([\w-]+)/i.exec(html)?.[1];
  const culture = getCulture(language);

  return culture && { "data-culture": culture };
}

/**
 * Add Cookiebot to the HTML as the very first script, so it can block the
 * other scripts in the HTML as well.
 */
export function createVitePlugin(
  /** Name of the package, which is shown in warnings */
  name: string,
  options: ICookiebotPluginOptions,
): CookiebotVitePlugin {
  return {
    name,
    configResolved({ logger }) {
      if (!options.cookiebotId) {
        logger.warn(
          `[${name}] No Cookiebot ID found. Please set a valid ID in your Vite config.`,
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
              ...(options.culture === PAGE_CULTURE && getHtmlCulture(html)),
              src: CONSENT_BANNER_URL,
              [HTML_BANNER_ATTRIBUTE]: true,
            },
            injectTo: "head-prepend",
          },
        ],
      }),
    },
  };
}
