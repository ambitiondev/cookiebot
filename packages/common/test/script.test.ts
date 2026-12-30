// Vendor
import { describe, expect, test, vi } from "vitest";

// Utils
import { createScript, ignoreAppScripts } from "../src";

describe("createScript", () => {
  test("creates a script with attributes", () => {
    const script = createScript("https://example.com/script.js", {
      id: "test-id",
      "data-cbid": "cb-id",
    });

    expect(script).toBeInstanceOf(HTMLScriptElement);
    expect(script.src).toBe("https://example.com/script.js");
    expect(script.async).toBe(true);
    expect(script.id).toBe("test-id");
    expect(script.dataset.cbid).toBe("cb-id");
  });

  test("can keep the order of scripts", () => {
    expect(createScript("/script.js", {}, false).async).toBe(false);
  });
});

describe("ignoreAppScripts", () => {
  test("only marks scripts of the app", () => {
    expect(
      ignoreAppScripts(
        '<script src="/app.js"></script><script src="/other.js"></script>',
        (attributes) => attributes.includes("/app.js"),
      ),
    ).toBe(
      '<script data-cookieconsent="ignore" src="/app.js"></script><script src="/other.js"></script>',
    );
  });

  test("passes the attributes and the HTML after the tag", () => {
    const isAppScript = vi.fn(() => false);

    ignoreAppScripts("<p></p><script async>run()</script>", isAppScript);

    expect(isAppScript).toHaveBeenCalledExactlyOnceWith(
      " async",
      "run()</script>",
    );
  });

  test("leaves scripts that are already marked alone", () => {
    const html = '<script data-cookieconsent="marketing"></script>';

    expect(ignoreAppScripts(html, () => true)).toBe(html);
  });
});
