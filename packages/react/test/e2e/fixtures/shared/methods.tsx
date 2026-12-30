"use client";

import { CookieDeclaration, useCookiebot } from "@ambitiondev/react-cookiebot";
import { useRef, useState } from "react";

/** Buttons for everything that useCookiebot() can do */
export function MethodsPage() {
  const element = useRef<HTMLDivElement>(null);
  const cookiebot = useCookiebot();
  const [culture, setCulture] = useState("fr");
  const own = useCookiebot({ culture });

  const buttons = {
    "show-banner": () => cookiebot.consentBanner(),
    "destroy-banner": () => cookiebot.destroyConsentBanner(),
    "reset-banner": () => cookiebot.resetConsentBanner(),
    renew: () => cookiebot.renew(),
    "show-declaration": () => cookiebot.cookieDeclaration(element),
    "destroy-declaration": () => cookiebot.destroyCookieDeclaration(element),
    "own-culture": () => own.consentBanner(),
    "change-own-culture": () => setCulture("es"),
  };

  return (
    <>
      <h1>Methods</h1>
      {Object.entries(buttons).map(([name, onClick]) => (
        <button key={name} data-testid={name} onClick={onClick}>
          {name}
        </button>
      ))}
      <div ref={element} data-testid="declaration" />
    </>
  );
}

export const DeclarationPage = ({ culture }: { culture: string }) => (
  <>
    <h1>Declaration</h1>
    <CookieDeclaration culture={culture} data-testid="declaration" />
  </>
);
