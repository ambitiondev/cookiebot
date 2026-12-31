// Vendor
import {
  addImports,
  addPlugin,
  addServerPlugin,
  addTemplate,
  createResolver,
  defineNuxtModule,
} from "@nuxt/kit";

// Cookiebot
import type { ICookiebotPluginOptions } from "@ambitiondev/cookiebot-common";

// Package
import { name, version } from "../package.json";

/** Options that work with and without the runtime config */
type ModuleOptionsBase = Omit<ICookiebotPluginOptions, "cookiebotId"> & {
  /**
   * Configure if the consent banner should be shown automatically. Defaults to `true`.
   * Override this behaviour if you would like to add stateful logic to the consent banner.
   *
   * Locale from `nuxt-i18n` is detected automatically to set culture for your Cookiebot implementation.
   */
  autoConsentBanner: boolean;
};

/** The Cookiebot ID comes from `runtimeConfig.public.cookiebotId` */
type ModuleOptionsWithRuntimeConfig = ModuleOptionsBase & {
  /**
   * Configure if the module should use Nuxt's runtime config.
   */
  useRuntimeConfig: true;
};

/** The Cookiebot ID is in the options themselves */
type ModuleOptionsWithoutRuntimeConfig = ModuleOptionsBase & {
  /**
   * Configure if the module should use Nuxt's runtime config. Defaults to `false`.
   */
  useRuntimeConfig?: false;
  /**
   * Your Cookiebot ID found in the Cookiebot admin interface.
   */
  cookiebotId: string;
};

/** Options for `cookiebot` in your Nuxt config */
export type ModuleOptions =
  | ModuleOptionsWithRuntimeConfig
  | ModuleOptionsWithoutRuntimeConfig;

/** The options with their defaults, as the app gets them */
export type ResolvedModuleOptions = ModuleOptionsBase & {
  /**
   * The Cookiebot ID from the module options. Empty when the runtime config is used.
   */
  cookiebotId: string;
  useRuntimeConfig?: boolean;
};

/**
 * Nuxt module that shows the consent banner and adds `useCookiebot()` and
 * `useCookiebotConsent()`.
 *
 * @see https://cookiebot.ambitiondev.io/nuxt/installation
 *
 * @example
 * ```ts
 * export default defineNuxtConfig({
 *   modules: ["@ambitiondev/nuxt-cookiebot"],
 *   cookiebot: { cookiebotId: "YOUR_COOKIEBOT_ID" },
 * });
 * ```
 */
export default defineNuxtModule<ModuleOptions>({
  meta: {
    name,
    version,
    configKey: "cookiebot",
    compatibility: {
      nuxt: "^3.0.0 || ^4.0.0",
    },
  },
  defaults: {
    autoConsentBanner: true,
    blockingMode: "none",
    consentmode: undefined,
    cookiebotId: "",
    culture: undefined,
    level: undefined,
    type: undefined,
    useRuntimeConfig: false,
  },
  moduleDependencies: {
    "@nuxt/scripts": {
      version: ">=0.8.0",
    },
    "@nuxtjs/i18n": {
      optional: true,
      version: ">=9.0.0 || >=10.0.0",
    },
  },
  /** Adds the plugins and composables to the app, with your options */
  async setup(options, nuxt) {
    const { resolve } = createResolver(import.meta.url);
    const runtimeDir = await resolve("./runtime");

    // Inject options via virtual template
    nuxt.options.alias["#cookiebot-options"] = addTemplate({
      filename: "cookiebot-options.mjs",
      getContents: () =>
        Object.entries(options)
          .map(
            ([key, value]) =>
              `export const ${key} = ${JSON.stringify(value, null, 2)}`,
          )
          .join("\n"),
    }).dst;

    // Append, so the i18n plugin has set the locale before ours reads it
    addPlugin({ src: resolve(runtimeDir, "plugin") }, { append: true });

    addServerPlugin(resolve(runtimeDir, "server/ignore-nuxt-scripts"));

    addImports({
      name: "useCookiebot",
      as: "useCookiebot",
      from: resolve(runtimeDir, "composable"),
    });
    addImports({
      name: "useCookiebotConsent",
      from: resolve(runtimeDir, "consent"),
    });
  },
});
