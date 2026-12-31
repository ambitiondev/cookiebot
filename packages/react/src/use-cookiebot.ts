"use client";

import {
  createCookiebot,
  getHtmlBannerOptions,
  mergeOptions,
  PAGE_CULTURE,
  watchPage,
  type ICookiebotMethods,
  type ICookiebotScriptOptions,
} from "@ambitiondev/cookiebot-common";
import { useEffect, useState, type RefObject } from "react";

import {
  followCulture,
  stopFollowingCulture,
  updateBannerCulture,
  updateCulture,
} from "./culture.js";
import { sharePageInBrowser } from "./head-script.js";
import { warn } from "./warn.js";

/** Options for `useCookiebot()`, which override those of `<ConsentBanner>` and the Vite plugin */
export type CookiebotSettings = ICookiebotScriptOptions;

/** An element, or a ref from `useRef()` */
type Target = HTMLElement | RefObject<HTMLElement | null> | null;

/** The options of `<ConsentBanner>`, which are the default for every component */
let bannerOptions: ICookiebotScriptOptions = {};

/** Save the options of `<ConsentBanner>`, so every component can use them */
export function setBannerOptions(options: ICookiebotScriptOptions) {
  bannerOptions = options;
}

/** Everything that has to be ready before Cookiebot changes the app */
export function startCookiebot() {
  sharePageInBrowser();
  watchPage();
}

/** Get the element itself, also from a ref of `useRef()` */
const getElement = (target: Target) =>
  target && "current" in target ? target.current : target;

/**
 * The methods for one component, which use the settings of its last render.
 *
 * @param settings - Options for this component only
 */
export function createComponentCookiebot(settings?: CookiebotSettings) {
  const component = {};
  let isFollowed = false;
  const cookiebot = createCookiebot({
    getOptions: () =>
      mergeOptions(getHtmlBannerOptions(), bannerOptions, settings),
    warn,
  });

  /** The language of the app, for when this component has none of its own */
  const getDefaultCulture = () =>
    mergeOptions(getHtmlBannerOptions(), bannerOptions).culture;

  const methods: ICookiebotMethods<Target> = {
    async consentBanner() {
      cookiebot.addBanner();
      isFollowed = true;
      followCulture(component, settings?.culture);
    },
    async cookieDeclaration(target) {
      cookiebot.addDeclaration(getElement(target));
    },
    async destroyConsentBanner() {
      isFollowed = false;
      stopFollowingCulture();
      cookiebot.removeBanner();
    },
    async destroyCookieDeclaration(target) {
      cookiebot.removeDeclaration(getElement(target));
    },
    renew: cookiebot.renew,
    async resetConsentBanner() {
      await methods.destroyConsentBanner();
      await methods.consentBanner();
    },
  };

  return {
    /** Use the settings of the last render from now on */
    updateSettings(newSettings?: CookiebotSettings) {
      const hadCulture = !!settings?.culture;

      settings = newSettings;

      if (!settings?.culture) {
        if (stopFollowingCulture(component)) {
          updateBannerCulture(getDefaultCulture());
        }
      } else if (hadCulture) {
        updateCulture(component, settings.culture);
      } else if (isFollowed) {
        followCulture(component, settings.culture);
      }
    },
    /** Start when the component is on the page. Returns a function to stop again. */
    start() {
      startCookiebot();
      // React has hidden the component and shows it again
      if (isFollowed) followCulture(component, settings?.culture);

      return () => {
        stopFollowingCulture(component);

        const culture = getDefaultCulture();

        // The page doesn't have to change before the banner follows it again
        if (culture === PAGE_CULTURE) updateBannerCulture(culture);
      };
    },
    methods,
  };
}

/**
 * Hook to show and change the consent banner and the cookie declaration. It uses
 * the options of `<ConsentBanner>` or the Vite plugin
 * (`@ambitiondev/vite-cookiebot`). The methods stay the same between renders.
 *
 * @param settings - Options for this component only
 * @returns Methods for the banner and the declaration
 * @see https://vue-nuxt-cookiebot.netlify.app/api/composable
 *
 * @example
 * ```tsx
 * const { renew } = useCookiebot();
 *
 * return <button onClick={renew}>Cookie settings</button>;
 * ```
 */
export function useCookiebot(
  settings?: CookiebotSettings,
): ICookiebotMethods<Target> {
  const [cookiebot] = useState(() => createComponentCookiebot(settings));

  useEffect(() => {
    cookiebot.updateSettings(settings);
  });
  useEffect(() => cookiebot.start(), [cookiebot]);

  return cookiebot.methods;
}
