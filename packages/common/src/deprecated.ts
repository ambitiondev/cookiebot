import { createScript } from "./script.js";

interface ScriptAttribute {
  name: string;
  value: string;
}

/**
 * Check if a value is an attribute for `createScriptWithOptions()`.
 *
 * @deprecated Will be removed in the next major version, without a replacement.
 */
export const isScriptAttribute = (obj: unknown): obj is ScriptAttribute => {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "name" in obj &&
    "value" in obj &&
    typeof (obj as ScriptAttribute).name === "string" &&
    typeof (obj as ScriptAttribute).value === "string"
  );
};

/**
 * Create a script tag, with its attributes in a list.
 *
 * @deprecated Will be removed in the next major version. Use `createScript()`.
 */
export const createScriptWithOptions = async (
  options: ScriptAttribute[],
  src: string,
  async = true,
  scriptType = "text/javascript",
) =>
  createScript(
    src,
    {
      type: scriptType,
      ...Object.fromEntries(options.map(({ name, value }) => [name, value])),
    },
    async,
  );

/**
 * Remove a script from an element, by its ID or the script itself.
 *
 * @deprecated Will be removed in the next major version. Use `element.remove()`.
 */
export const removeScript = async (
  context: HTMLElement | HTMLBodyElement,
  script: HTMLElement | string,
  resetHTML = false,
) => {
  const _script =
    typeof script === "string" ? context.querySelector(`#${script}`) : script;

  if (_script !== null) {
    context.removeChild(_script);
  }

  if (resetHTML === true) {
    context.innerHTML = "";
  }
};
