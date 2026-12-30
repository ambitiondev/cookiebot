import { useRuntimeConfig } from "#imports";
import { ignoreAppScripts } from "@ambitiondev/cookiebot-common";

interface HTMLContext {
  head?: string[];
  body?: string[];
  bodyAppend?: string[];
}

interface NitroApp {
  hooks: {
    hook: (name: string, callback: (html: HTMLContext) => void) => void;
  };
}

/** Mark the scripts that start the Nuxt app, so Cookiebot leaves them alone */
export const ignoreNuxtScripts = (html: string, buildAssetsDir: string) =>
  ignoreAppScripts(
    html,
    (attributes, rest) =>
      /^\s*window\.__NUXT__/.test(rest) ||
      attributes.includes('type="importmap"') ||
      !!attributes.match(/\ssrc="([^"]*)"/)?.[1]?.includes(buildAssetsDir),
  );

export default (nitroApp: NitroApp) => {
  const { buildAssetsDir } = useRuntimeConfig().app;

  function handle(html: HTMLContext) {
    for (const section of ["head", "body", "bodyAppend"] as const) {
      html[section] = html[section]?.map((part) =>
        ignoreNuxtScripts(part, buildAssetsDir),
      );
    }
  }

  nitroApp.hooks.hook("render:html", handle);
  // With streaming, the last scripts are added here
  nitroApp.hooks.hook("render:html:close", handle);
};
