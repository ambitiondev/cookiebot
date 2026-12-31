"use client";

import { CookieDeclaration, useCookiebot } from "@ambitiondev/react-cookiebot";
import { useEffect, useState } from "react";

declare global {
  interface Window {
    /** Names of the scripts that ran */
    ranScripts?: string[];
  }
}

const CATEGORIES = ["preferences", "statistics", "marketing"];

/** Scripts that Cookiebot holds back until their category is accepted */
const MarkedScripts = ({ page }: { page: string }) =>
  CATEGORIES.map((category) => (
    <script
      key={`${page} ${category}`}
      type="text/plain"
      data-cookieconsent={category}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `(window.ranScripts ??= []).push("${page}: ${category}"); window.dispatchEvent(new Event("scriptran"));`,
      }}
    />
  ));

function RanScripts() {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    const update = () => setNames([...(window.ranScripts ?? [])]);

    update();
    window.addEventListener("scriptran", update);

    return () => window.removeEventListener("scriptran", update);
  }, []);

  return (
    <>
      <h2>Scripts that ran</h2>
      <div role="status">
        {names.length === 0 && <p>None yet, they wait for consent.</p>}
        <ul>
          {names.map((name, index) => (
            <li key={index}>{name}</li>
          ))}
        </ul>
      </div>
    </>
  );
}

function BannerButtons() {
  const { consentBanner, destroyConsentBanner, renew, resetConsentBanner } =
    useCookiebot();

  return (
    <p>
      <button type="button" onClick={renew}>
        Change consent
      </button>{" "}
      <button type="button" onClick={resetConsentBanner}>
        Reset banner
      </button>{" "}
      <button type="button" onClick={destroyConsentBanner}>
        Destroy banner
      </button>{" "}
      <button type="button" onClick={consentBanner}>
        Show banner
      </button>
    </p>
  );
}

/** The text is always in English, only Cookiebot follows the language */
export const HomePage = () => (
  <main lang="en">
    <h1>Home</h1>
    <BannerButtons />
    <RanScripts />
    <MarkedScripts page="home" />
  </main>
);

export const CookiesPage = ({ language }: { language: string }) => (
  <main lang="en">
    <h1>Cookies</h1>
    <BannerButtons />
    <RanScripts />
    <MarkedScripts page="cookies" />
    <CookieDeclaration culture={language} lang={language} />
  </main>
);
