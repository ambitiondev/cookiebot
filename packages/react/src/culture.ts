import { setBannerCulture } from "@ambitiondev/cookiebot-common";

/** The component that the banner follows: the last one with its own culture */
let owner: object | undefined;

export function followCulture(component: object, culture?: string) {
  if (!culture) return;

  owner = component;
  setBannerCulture(culture);
}

export function updateCulture(component: object, culture?: string) {
  if (culture && owner === component) setBannerCulture(culture);
}

/** The banner follows `<ConsentBanner>`, unless a component has its own culture */
export function updateBannerCulture(culture?: string) {
  if (culture && !owner) setBannerCulture(culture);
}

/** Without a component, it stops for all of them */
export function stopFollowingCulture(component = owner) {
  if (owner === component) owner = undefined;
}
