"use client";

import {
  BANNER_ID,
  CONSENT_BANNER_URL,
  getBannerAttributes,
  HTML_BANNER_ATTRIBUTE,
  type ICookiebotPluginOptions,
  type ICookiebotScriptOptions,
} from "@ambitiondev/cookiebot-common";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { updateBannerCulture } from "./culture.js";
import { getHeadScript, putBannerFirst } from "./head-script.js";
import {
  createComponentCookiebot,
  setBannerOptions,
  startCookiebot,
} from "./use-cookiebot.js";

/** All options of Cookiebot, with the Cookiebot ID */
export interface ConsentBannerProps
  extends ICookiebotPluginOptions, Pick<ICookiebotScriptOptions, "nonce"> {
  /**
   * Where the scripts of your app are, if you serve them from a CDN. Automatic
   * blocking leaves them alone then. Starts with `https://`.
   */
  cdnUrl?: string;
}

/** Only the difference between server and browser counts, and that never changes */
const subscribe = () => () => undefined;

/**
 * React removes the script when the component is gone, for example when Next.js
 * opens a page with another root layout. Cookiebot is still there and needs it.
 */
function keepScript(script: HTMLScriptElement | null) {
  const parent = script?.parentNode;

  if (!parent) return;

  return () => {
    if (script.isConnected) {
      queueMicrotask(() => {
        if (!document.getElementById(BANNER_ID)) document.head.prepend(script);
      });
    } else {
      // Already destroyed, but React can only remove a script that's still there
      parent.append(script);
    }
  };
}

/**
 * Shows the consent banner. Put it at the top of the `<head>` with server-side
 * rendering, so Cookiebot can block the scripts after it. The banner follows the
 * `culture`, and all options are the default for `useCookiebot()`.
 *
 * You don't need this in an app with Vite and without server-side rendering. Use
 * `@ambitiondev/vite-cookiebot` then.
 *
 * @see https://vue-nuxt-cookiebot.netlify.app/react/installation
 *
 * @example
 * ```tsx
 * <head>
 *   <ConsentBanner cookiebotId="YOUR_COOKIEBOT_ID" />
 * </head>
 * ```
 */
export function ConsentBanner({ cdnUrl, ...options }: ConsentBannerProps) {
  const isInHtml = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  // Must not change, because React would change the script behind our back
  const [html] = useState(() => {
    if (!isInHtml) return undefined;

    const { fetchpriority, ...attributes } = getBannerAttributes(options);

    return {
      attributes: { ...attributes, fetchPriority: fetchpriority as "high" },
      headScript: getHeadScript({
        autoBlocking: options.blockingMode === "auto",
        cdnUrl,
      }),
    };
  });
  const isAdded = useRef(false);
  const { culture } = options;

  useEffect(() => {
    setBannerOptions(options);
  });

  useEffect(() => {
    startCookiebot();
    putBannerFirst();
  }, []);

  useEffect(() => {
    let isCurrent = true;

    // Wait until the script of a previous banner is back
    queueMicrotask(() => {
      if (!isCurrent) return;

      // A banner in the HTML isn't added again, but its ID is checked
      if (!isAdded.current && (html || !document.getElementById(BANNER_ID))) {
        createComponentCookiebot().methods.consentBanner();
      }

      isAdded.current = true;
      updateBannerCulture(culture);
    });

    return () => {
      isCurrent = false;
    };
  }, [culture, html]);

  if (!html) return null;

  return (
    <>
      <script
        data-cookieconsent="ignore"
        nonce={options.nonce}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: html.headScript }}
      />
      <script
        ref={keepScript}
        id={BANNER_ID}
        {...html.attributes}
        {...{ [HTML_BANNER_ATTRIBUTE]: "" }}
        src={CONSENT_BANNER_URL}
        suppressHydrationWarning
      />
    </>
  );
}
