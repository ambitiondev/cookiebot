/** Value of `culture` to use the language of the page: `<html lang="…">` */
export const PAGE_CULTURE = "page";

/** Marks a banner or declaration that follows the language of the page */
export const PAGE_CULTURE_ATTRIBUTE = "data-page-culture";

/** Cookiebot only knows a language like `nl`. With `nl-NL`, it shows English. */
export const getCulture = (language?: string) =>
  language?.split(/[-_]/)[0].toLowerCase() || undefined;

export const getPageCulture = () =>
  typeof document === "undefined"
    ? undefined
    : getCulture(document.documentElement.lang);
