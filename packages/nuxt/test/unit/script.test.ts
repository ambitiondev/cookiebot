// Vendor
import { describe, test, expect } from "vitest";

// Util
import { buildConsentBannerScriptOptions } from "../../src/runtime/script-helper";

describe("buildConsentBannerScriptOptions", () => {
  test("should return the correct script options for provided Cookiebot options", () => {
    const result = buildConsentBannerScriptOptions("test-id", {
      type: "optin",
      level: "strict",
      culture: "en-US",
      blockingMode: "auto",
      consentmode: true,
    });

    expect(result["data-cbid"]).toBe("test-id");
    expect(result["data-type"]).toBe("optin");
    expect(result["data-level"]).toBe("strict");
    expect(result["data-culture"]).toBe("en-US");
    expect(result["data-blockingmode"]).toBe("auto");
    expect(result["data-consentmode"]).toBe("true");
  });

  test("should map consentmode false to disabled", () => {
    const result = buildConsentBannerScriptOptions("test-id", {
      consentmode: false,
    });

    expect(result["data-consentmode"]).toBe("disabled");
  });

  test("should map consentmode disabled to disabled", () => {
    const result = buildConsentBannerScriptOptions("test-id", {
      consentmode: "disabled",
    });

    expect(result["data-consentmode"]).toBe("disabled");
  });
});
