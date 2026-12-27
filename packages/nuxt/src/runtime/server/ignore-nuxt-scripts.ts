import { useRuntimeConfig } from "#imports";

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

/**
 * Mark the scripts that start the Nuxt app, so Cookiebot leaves them alone.
 * With automatic blocking it holds them back otherwise, which breaks the app.
 */
export function ignoreNuxtScripts(html: string, buildAssetsDir: string) {
  return html.replace(
    /<script\b([^>]*)>(\s*window\.__NUXT__)?/g,
    (tag, attributes: string, state: string | undefined) => {
      const isNuxtScript =
        state !== undefined ||
        attributes.includes('type="importmap"') ||
        attributes.match(/\ssrc="([^"]*)"/)?.[1]?.includes(buildAssetsDir);

      return isNuxtScript && !attributes.includes("data-cookieconsent")
        ? tag.replace("<script", '<script data-cookieconsent="ignore"')
        : tag;
    },
  );
}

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
