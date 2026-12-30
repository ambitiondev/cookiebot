import type { ICookiebotScriptOptions } from "./types.js";

/**
 * Merge options, where later ones take precedence. Empty options are skipped,
 * so they don't remove an option that has been set before.
 */
export function mergeOptions(
  ...sources: (ICookiebotScriptOptions | undefined)[]
): ICookiebotScriptOptions {
  return Object.fromEntries(
    sources
      .flatMap((source) => Object.entries(source ?? {}))
      .filter(
        ([, value]) => value !== undefined && value !== null && value !== "",
      ),
  );
}
