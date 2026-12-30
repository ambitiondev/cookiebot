import { CONSENT_BANNER_URL } from "@ambitiondev/cookiebot-common";
import { afterEach, describe, expect, test, vi } from "vitest";

import {
  getHeadScript,
  putBannerFirst,
  sharePageInBrowser,
} from "../../src/head-script";
import { sharePage, type SharedPage } from "../../src/share-page";

const page = window as unknown as SharedPage;
const getCategory = (script: Element) =>
  script.getAttribute("data-cookieconsent");

/** Like the scripts that Next.js adds for the next page */
function createScript(src: string, method: "property" | "attribute" = "property") {
  const script = document.createElement("script");

  if (method === "property") script.src = src;
  else script.setAttribute("src", src);

  return script;
}

/** Cookiebot gives every new script its own `src`, to check the URL */
function loadCookiebot() {
  const banner = createScript(CONSENT_BANNER_URL);
  const { createElement } = document;
  const src = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src");

  document.createElement = ((name: string) =>
    Object.defineProperty(createElement.call(document, name), "src", {
      ...src,
    })) as typeof createElement;
  document.head.append(banner);
  banner.dispatchEvent(new Event("load"));
}

afterEach(() => {
  delete page.__cookiebotReact;
  delete (document as Partial<Document>).createElement;
  document.head.replaceChildren();
  document.body.replaceChildren();
});

test("can't end the script in the HTML with an option", () => {
  const cdnUrl = "https://cdn.example.com/</script><script>alert(1)//";
  const script = getHeadScript({ autoBlocking: true, cdnUrl });

  expect(script).not.toMatch(/<\/?script/);
  expect(script).toContain("\\u003c/script>");
});

describe("scripts of the app", () => {
  test("marks those of the next page, also without <ConsentBanner>", () => {
    sharePageInBrowser();
    loadCookiebot();

    for (const method of ["property", "attribute"] as const) {
      expect(getCategory(createScript("/_next/static/a.js", method))).toBe("ignore");
      expect(
        getCategory(createScript("https://other.example.com/_next/static/a.js", method)),
      ).toBeNull();
    }
  });

  test("marks those of the CDN", () => {
    sharePage(CONSENT_BANNER_URL, {
      autoBlocking: true,
      cdnUrl: "https://cdn.example.com/app",
    });
    loadCookiebot();

    expect(
      getCategory(createScript("https://cdn.example.com/app/_next/static/a.js")),
    ).toBe("ignore");
    expect(
      getCategory(createScript("https://cdn.example.com/other/_next/static/a.js")),
    ).toBeNull();
  });

  test("keeps going with invalid URLs", () => {
    const invalid = createScript("https://[");

    document.head.append(invalid);
    sharePage(CONSENT_BANNER_URL, { autoBlocking: true, cdnUrl: "https://[" });
    loadCookiebot();

    expect(getCategory(invalid)).toBeNull();
    expect(getCategory(createScript("https://["))).toBeNull();
    expect(getCategory(createScript("/_next/static/a.js"))).toBe("ignore");
  });

  test("leaves a script alone that already has a category", () => {
    document.head.innerHTML =
      '<script data-cookieconsent="marketing" src="/_next/static/a.js"></script>' +
      '<script src="/_next/static/b.js"></script>';
    sharePageInBrowser();

    expect([...document.scripts].map(getCategory)).toEqual(["marketing", "ignore"]);
  });
});

describe("banner at the start of the page", () => {
  test.each(["insertBefore", "moveBefore"])(
    "moves it with the focus, using %s",
    (method) => {
      const move = vi.fn(Node.prototype.insertBefore);

      if (method === "moveBefore") Object.assign(document.body, { moveBefore: move });
      document.body.innerHTML = "<main></main><div><button>Accept</button></div>";

      const [main, banner] = document.body.children;
      const button = document.querySelector("button");

      page.__cookiebotReact = [document.createElement("div"), banner];
      button?.focus();
      putBannerFirst();

      expect([...document.body.children]).toEqual([banner, main]);
      expect(document.activeElement).toBe(button);
      expect(move).toHaveBeenCalledTimes(method === "moveBefore" ? 1 : 0);
      delete (document.body as { moveBefore?: unknown }).moveBefore;
    },
  );
});
