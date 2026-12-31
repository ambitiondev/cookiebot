// Puts the text of sharePage() in the build, see src/share-page-text.ts
import { writeFile } from "node:fs/promises";

import { minify } from "vite";

import { sharePage } from "../dist/share-page.js";

const { code } = await minify("share-page.js", `export default ${sharePage}`);
const text = code.trim().replace(/^export default\s*/, "").replace(/;$/, "");

if (!text.startsWith("function")) {
  throw new Error(`Expected a function, but got: ${text.slice(0, 80)}`);
}

await writeFile(
  new URL("../dist/share-page-text.js", import.meta.url),
  `export const SHARE_PAGE = ${JSON.stringify(text)};\n`,
);
