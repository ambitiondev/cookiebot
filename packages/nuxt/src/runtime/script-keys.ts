import { injectHead } from "#imports";

/**
 * Give every external script a fixed key. Cookiebot changes the `type` of the
 * scripts it blocks, so Nuxt no longer recognizes them without one. It would
 * add them a second time, and they would run twice.
 */
export function addScriptKeys() {
  injectHead().use({
    key: "cookiebot-script-keys",
    hooks: {
      "entries:normalize": ({ tags }) => {
        for (const tag of tags) {
          if (tag.tag !== "script" || tag.key || !tag.props.src) continue;

          // The nonce can be different in the browser
          const { nonce: _, ...props } = tag.props;

          tag.key = JSON.stringify(Object.entries(props).sort());
          tag.props["data-hid"] = tag.key;
        }
      },
    },
  });
}
