/**
 * Create a script tag, without adding it to the page.
 *
 * @param src - URL of the script
 * @param attributes - Other attributes for the script tag, by name
 * @param async - Whether the script can run before scripts that were added earlier
 * @returns The script tag
 */
export function createScript(
  src: string,
  attributes: Record<string, string>,
  async = true,
) {
  const script = document.createElement("script");

  script.src = src;
  script.async = async;

  for (const [name, value] of Object.entries(attributes)) {
    script.setAttribute(name, value);
  }

  return script;
}

/**
 * Mark the scripts of the app itself in a piece of HTML, so Cookiebot leaves
 * them alone. With automatic blocking it holds them back otherwise, which breaks
 * the app.
 *
 * @param html - HTML with script tags
 * @param isAppScript - Whether a script belongs to the app. It gets the attributes
 * of the script tag, and the HTML that comes after it.
 * @returns The HTML with the scripts marked
 */
export function ignoreAppScripts(
  html: string,
  isAppScript: (attributes: string, rest: string) => boolean,
) {
  return html.replace(
    /<script\b([^>]*)>/g,
    (tag, attributes: string, offset: number) =>
      !attributes.includes("data-cookieconsent") &&
      isAppScript(attributes, html.slice(offset + tag.length))
        ? tag.replace("<script", '<script data-cookieconsent="ignore"')
        : tag,
  );
}
