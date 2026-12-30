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
 */
export function ignoreAppScripts(
  html: string,
  /** Gets the attributes of a script tag, and the HTML that comes after it */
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
