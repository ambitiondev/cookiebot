/** Value of `culture` to use the language of the page: `<html lang="…">` */
export const PAGE_CULTURE = "page";

/** Marks a banner or declaration that follows the language of the page */
export const PAGE_CULTURE_ATTRIBUTE = "data-page-culture";

/**
 * Get the language that Cookiebot needs. It only knows a language like `nl`, and
 * shows its default language for `nl-NL`.
 *
 * @param language - Language of the page, with or without a country
 * @returns The language without a country, or `undefined` if there is none
 */
export const getCulture = (language?: string) =>
  language?.split(/[-_]/)[0].toLowerCase() || undefined;

/**
 * Get the language of the page, from the `lang` of the `<html>` tag.
 *
 * @returns The language without a country, or `undefined` on the server
 */
export const getPageCulture = () =>
  typeof document === "undefined"
    ? undefined
    : getCulture(document.documentElement.lang);
