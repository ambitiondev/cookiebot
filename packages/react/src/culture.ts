import { setBannerCulture } from "@ambitiondev/cookiebot-common";

/** The component that the banner follows: the last one with its own culture */
let owner: object | undefined;

/** Let the banner follow the culture of this component from now on */
export function followCulture(component: object, culture?: string) {
  if (!culture) return;

  owner = component;
  setBannerCulture(culture);
}

/** Pass a new culture to the banner, if it follows this component */
export function updateCulture(component: object, culture?: string) {
  if (culture && owner === component) setBannerCulture(culture);
}

/** The banner follows `<ConsentBanner>`, unless a component has its own culture */
export function updateBannerCulture(culture?: string) {
  if (culture && !owner) setBannerCulture(culture);
}

/**
 * Stop following this component. Without a component, it stops for all of them.
 *
 * @returns Whether the banner did follow this component
 */
export function stopFollowingCulture(component = owner) {
  if (!owner || owner !== component) return false;

  owner = undefined;

  return true;
}
