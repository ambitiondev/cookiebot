import { injectHead } from "#imports";

/** Find the element of a script that is already on the page */
function findScript(key: string | undefined, content: unknown) {
  return Array.from(document.scripts).find((script) =>
    key ? script.dataset.hid === key : content && script.text === content,
  );
}

/**
 * Help Nuxt recognize the scripts that Cookiebot has changed. Otherwise they
 * would run twice.
 */
export function addScriptKeys() {
  injectHead().use({
    key: "cookiebot-script-keys",
    hooks: {
      "entries:normalize": ({ tags }) => {
        for (const tag of tags) {
          if (tag.tag !== "script") continue;

          // Cookiebot changes the attributes of external scripts, so Nuxt needs
          // a fixed key. Otherwise it adds them a second time.
          if (!tag.key && tag.props.src) {
            // The nonce can be different in the browser
            const { nonce: _, ...props } = tag.props;

            tag.key = JSON.stringify(Object.entries(props).sort());
            tag.props["data-hid"] = tag.key;
          }

          // Cookiebot changes the type of a script when it runs it. Nuxt must not
          // change it back, because Cookiebot would run the script again.
          if (import.meta.client && tag.props.type === "text/plain") {
            const script = findScript(
              tag.key,
              tag.innerHTML ?? tag.textContent,
            );

            if (script && script.type !== "text/plain") delete tag.props.type;
          }
        }
      },
    },
  });
}
