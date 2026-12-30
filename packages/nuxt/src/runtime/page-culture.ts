import { injectHead } from "#imports";
import {
  getCulture,
  getPageCulture,
  PAGE_CULTURE_ATTRIBUTE,
} from "@ambitiondev/cookiebot-common";

interface Tag {
  tag: string;
  props: Record<string, string>;
}

/**
 * Give the banner the language of the page. The server only knows it when all
 * tags are there. In the browser, Nuxt would put the first language back.
 */
export function addPageCulture() {
  injectHead().use({
    key: "cookiebot-page-culture",
    hooks: {
      "tags:resolve": ({ tags }: { tags: Tag[] }) => {
        const banner = tags.find(
          ({ props }) => props[PAGE_CULTURE_ATTRIBUTE] === "true",
        );

        if (!banner) return;

        const html = tags.find(({ tag }) => tag === "htmlAttrs");
        const culture = import.meta.server
          ? getCulture(html?.props.lang)
          : getPageCulture();

        if (culture) banner.props["data-culture"] = culture;
      },
    },
  });
}
