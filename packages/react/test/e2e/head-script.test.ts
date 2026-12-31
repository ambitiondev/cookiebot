import { readFile } from "node:fs/promises";

import { expect, test } from "vitest";

// The bundler of an app can change a function in a way that breaks its text
test("has the head script as text in the build", async () => {
  const file = new URL("../../dist/share-page-text.js", import.meta.url);

  expect(await readFile(file, "utf8")).toMatch(
    /^export const SHARE_PAGE = "function /,
  );
});
