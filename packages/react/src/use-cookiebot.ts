"use client";

import {
  createCookiebot,
  getHtmlBannerOptions,
  mergeOptions,
  PAGE_CULTURE,
  watchPage,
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

export type CookiebotSettings = ICookiebotScriptOptions;

type Target = HTMLElement | RefObject<HTMLElement | null> | null;

/** The options of `<ConsentBanner>`, which are the default for every component */
let bannerOptions: ICookiebotScriptOptions = {};

export function setBannerOptions(options: ICookiebotScriptOptions) {
  bannerOptions = options;
}

/** Everything that has to be ready before Cookiebot changes the app */
export function startCookiebot() {
  sharePageInBrowser();
  watchPage();
}

const getElement = (target: Target) =>
  target && "current" in target ? target.current : target;

/** The methods for one component, which use the settings of its last render */
export function createComponentCookiebot(settings?: CookiebotSettings) {
  const component = {};
  let isFollowed = false;
  const cookiebot = createCookiebot({
    getOptions: () =>
      mergeOptions(getHtmlBannerOptions(), bannerOptions, settings),
    warn,
  });

  async function consentBanner() {
    cookiebot.addBanner();
    isFollowed = true;
    followCulture(component, settings?.culture);
  }

  async function destroyConsentBanner() {
    isFollowed = false;
    stopFollowingCulture();
    cookiebot.removeBanner();
  }

  return {
    updateSettings(newSettings?: CookiebotSettings) {
      settings = newSettings;
      updateCulture(component, settings?.culture);
    },
    start() {
      startCookiebot();
      // React has hidden the component and shows it again
      if (isFollowed) followCulture(component, settings?.culture);

      return () => {
        stopFollowingCulture(component);

        const { culture } = mergeOptions(getHtmlBannerOptions(), bannerOptions);

        // The page doesn't have to change before the banner follows it again
        if (culture === PAGE_CULTURE) updateBannerCulture(culture);
      };
    },
    methods: {
      consentBanner,
      cookieDeclaration: async (target: Target) =>
        cookiebot.addDeclaration(getElement(target)),
      destroyConsentBanner,
      destroyCookieDeclaration: async (target: Target) =>
        cookiebot.removeDeclaration(getElement(target)),
      renew: cookiebot.renew,
      resetConsentBanner: async () => {
        await destroyConsentBanner();
        await consentBanner();
      },
    },
  };
}

export function useCookiebot(settings?: CookiebotSettings) {
  const [cookiebot] = useState(() => createComponentCookiebot(settings));

  useEffect(() => {
    cookiebot.updateSettings(settings);
  });
  useEffect(() => cookiebot.start(), [cookiebot]);

  return cookiebot.methods;
}
