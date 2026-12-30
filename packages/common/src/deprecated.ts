import { createScript } from "./script.js";

interface ScriptAttribute {
  name: string;
  value: string;
}

/** @deprecated Will be removed in the next major version, without a replacement. */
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

/** @deprecated Will be removed in the next major version. Use `createScript()`. */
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

/** @deprecated Will be removed in the next major version. Use `element.remove()`. */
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
