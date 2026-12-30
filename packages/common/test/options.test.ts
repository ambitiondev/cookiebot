import { expect, test } from "vitest";

import { mergeOptions } from "../src";

test("later options take precedence", () => {
  expect(
    mergeOptions(
      { cookiebotId: "test-id", culture: "nl", consentmode: true },
      undefined,
      { culture: "en", consentmode: false },
    ),
  ).toEqual({ cookiebotId: "test-id", culture: "en", consentmode: false });
});

test.each([undefined, null, ""])("%j doesn't remove an option", (culture) => {
  expect(mergeOptions({ culture: "nl" }, { culture } as never)).toEqual({
    culture: "nl",
  });
});
