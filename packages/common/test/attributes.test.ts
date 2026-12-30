import { describe, expect, test } from "vitest";

import {
  getBannerAttributes,
  getOptionAttributes,
  toScriptAttributes,
} from "../src";

describe("getOptionAttributes", () => {
  test("returns an attribute for every option", () => {
    expect(
      getOptionAttributes({
        blockingMode: "auto",
        consentmode: true,
        culture: "nl",
        level: "strict",
        type: "optin",
      }),
    ).toEqual({
      "data-blockingmode": "auto",
      "data-consentmode": "true",
      "data-culture": "nl",
      "data-level": "strict",
      "data-type": "optin",
    });
  });

  test("leaves out options that aren't set", () => {
    expect(getOptionAttributes({ culture: undefined })).toEqual({});
  });

  test.each([false, "disabled"] as const)(
    "disables consent mode with %s",
    (consentmode) => {
      expect(getOptionAttributes({ consentmode })).toEqual({
        "data-consentmode": "disabled",
      });
    },
  );
});

describe("getBannerAttributes", () => {
  test("adds the ID and the options", () => {
    expect(
      getBannerAttributes({ cookiebotId: "test-id", culture: "nl" }),
    ).toEqual({
      "data-cbid": "test-id",
      "data-culture": "nl",
      fetchpriority: "high",
    });
  });

  test("only blocks injected scripts with automatic blocking", () => {
    const name = "data-autoblock-injected-scripts";

    expect(getBannerAttributes({ blockingMode: "auto" })[name]).toBe("true");
    expect(getBannerAttributes({ blockingMode: "none" })).not.toHaveProperty(
      name,
    );
  });

  test("has an empty ID when it isn't set", () => {
    expect(getBannerAttributes({})["data-cbid"]).toBe("");
  });
});

test("toScriptAttributes returns a list of names and values", () => {
  expect(toScriptAttributes({ id: "a", "data-type": "b" })).toEqual([
    { name: "id", value: "a" },
    { name: "data-type", value: "b" },
  ]);
});
