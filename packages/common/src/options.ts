import type { ICookiebotPluginOptions } from "./types.js";

type Options = Partial<ICookiebotPluginOptions>;

/**
 * Merge options, where later ones take precedence. Empty options are skipped,
 * so they don't remove an option that has been set before.
 */
export function mergeOptions(...sources: (Options | undefined)[]): Options {
  return Object.fromEntries(
    sources
      .flatMap((source) => Object.entries(source ?? {}))
      .filter(
        ([, value]) => value !== undefined && value !== null && value !== "",
      ),
  );
}
