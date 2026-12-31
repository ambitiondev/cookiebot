"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

import { useCookiebot } from "./use-cookiebot.js";

/** Props of a `<div>`. Cookiebot fills it, so it can't have its own content. */
export interface CookieDeclarationProps
  extends Omit<
    ComponentPropsWithoutRef<"div">,
    "children" | "dangerouslySetInnerHTML"
  > {
  /** Only needed without `<ConsentBanner>` and the Vite plugin */
  cookiebotId?: string;
  /**
   * Language of the declaration, which follows it when it changes. By default,
   * it's the `culture` of `<ConsentBanner>` or the Vite plugin.
   */
  culture?: string;
}

/**
 * Shows the cookie declaration, and loads it again when the culture changes. It
 * uses the options of `<ConsentBanner>` or the Vite plugin.
 *
 * @see https://vue-nuxt-cookiebot.netlify.app/react/cookie-declaration
 *
 * @example
 * ```tsx
 * <CookieDeclaration className="cookies" />
 * ```
 */
export function CookieDeclaration({
  cookiebotId,
  culture,
  ...props
}: CookieDeclarationProps) {
  const element = useRef<HTMLDivElement>(null);
  const { cookieDeclaration, destroyCookieDeclaration } = useCookiebot({
    cookiebotId,
    culture,
  });

  useEffect(() => {
    const { current } = element;

    // Strict mode runs this twice, and Cookiebot can't stop loading the first one
    const timeout = setTimeout(() => cookieDeclaration(current));

    return () => {
      clearTimeout(timeout);
      destroyCookieDeclaration(current);
    };
  }, [cookieDeclaration, culture, destroyCookieDeclaration]);

  return <div {...props} ref={element} />;
}
