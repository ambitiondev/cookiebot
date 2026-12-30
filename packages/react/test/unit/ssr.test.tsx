// @vitest-environment node

import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";

import { ConsentBanner, CookieDeclaration, useCookiebot } from "../../src";

const getScripts = (html: string) => html.match(/<script[^>]*>/g) ?? [];

function Button() {
  const { consentBanner } = useCookiebot();

  return <button onClick={consentBanner}>Show banner</button>;
}

test("renders the hook and the declaration without a banner", () => {
  expect(
    renderToString(
      <>
        <Button />
        <CookieDeclaration id="cookies" />
      </>,
    ),
  ).toBe('<button>Show banner</button><div id="cookies"></div>');
});

test("renders the banner with all options and the nonce", () => {
  const html = renderToString(
    <ConsentBanner
      cookiebotId="test-id"
      blockingMode="auto"
      consentmode={false}
      culture="nl"
      level="strict"
      nonce="abc"
      type="optin"
    />,
  );
  const [headScript, banner] = getScripts(html);

  // Blocks the page until it has run, so there can't be a script before it
  expect(banner).not.toMatch(/async|defer/);
  for (const attribute of [
    'src="https://consent.cookiebot.com/uc.js"',
    'id="AppCookiebotConsentBanner"',
    'data-cbid="test-id"',
    'data-blockingmode="auto"',
    'data-autoblock-injected-scripts="true"',
    'data-consentmode="disabled"',
    'data-culture="nl"',
    'data-level="strict"',
    'data-type="optin"',
    'nonce="abc"',
  ]) {
    expect(banner).toContain(attribute);
  }
  expect(headScript).toContain('data-cookieconsent="ignore"');
  expect(headScript).toContain('nonce="abc"');
});
