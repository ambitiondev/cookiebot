import {
  BANNER_ID,
  CONSENT_BANNER_URL,
  getBannerAttributes,
  getCulture,
  HTML_BANNER_ATTRIBUTE,
  ignoreAppScripts,
  PAGE_CULTURE,
  type ICookiebotPluginOptions,
} from "@ambitiondev/cookiebot-common";

export type {
  ICookiebotOptions,
  ICookiebotPluginOptions,
} from "@ambitiondev/cookiebot-common";

const NAME = "vite-cookiebot";

/**
 * What `cookiebot()` returns, which every version of Vite accepts as a plugin.
 * Vite's own type can't be used, because it's different in every version.
 */
export interface CookiebotVitePlugin {
  /** Name of the plugin, which Vite shows in errors */
  name: string;
  /** Puts the plugin after the others */
  enforce: "post";
  /** Warns when the Cookiebot ID is missing */
  configResolved: (config: {
    logger: { warn: (message: string) => void };
  }) => void;
  /** Adds Cookiebot to the HTML, and marks the scripts of the app */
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

/** Get the language of the page from its HTML, for `culture: "page"` */
function getHtmlCulture(html: string) {
  const language = /<html\b[^>]*?\slang=["']?([\w-]+)/i.exec(html)?.[1];
  const culture = getCulture(language);

  return culture && { "data-culture": culture };
}

/**
 * Vite plugin that shows the consent banner. It adds Cookiebot to your
 * `index.html` as the very first script, so it can block the scripts after it.
 *
 * It works with every framework. `useCookiebot()` of
 * `@ambitiondev/vue-cookiebot` and `@ambitiondev/react-cookiebot` uses the same
 * options, so you only set them here.
 *
 * @param options - Your Cookiebot ID, and how Cookiebot has to behave
 * @returns The plugin, for `plugins` in your Vite config
 * @see https://vue-nuxt-cookiebot.netlify.app/vite/installation
 *
 * @example
 * ```ts
 * // vite.config.ts
 * import { cookiebot } from "@ambitiondev/vite-cookiebot";
 * import { defineConfig } from "vite";
 *
 * export default defineConfig({
 *   plugins: [cookiebot({ cookiebotId: "YOUR_COOKIEBOT_ID" })],
 * });
 * ```
 */
export function cookiebot(
  options: ICookiebotPluginOptions,
): CookiebotVitePlugin {
  return {
    name: NAME,
    // Plugins with the same `order` run in the order of the list, and the last
    // one gets the top of the page. So this one has to come after them.
    enforce: "post",
    configResolved({ logger }) {
      if (!options.cookiebotId) {
        logger.warn(
          `[${NAME}] No Cookiebot ID found. Please set a valid ID in your Vite config.`,
        );
      }
    },
    transformIndexHtml: {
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
