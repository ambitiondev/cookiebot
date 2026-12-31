import { BANNER_ID, setBannerCulture } from "@ambitiondev/cookiebot-common";
import { watch } from "vue";

let stopFollowing: (() => void) | undefined;

/**
 * Keep the consent banner in the language of a component, also when that's already
 * on the page. The last component that calls this is followed.
 *
 * @param getCulture - Gets the current language, like `nl` or `page`
 */
export async function followCulture(getCulture: () => string | undefined) {
  // Vue stops a watcher when the component that made it is gone, but the banner
  // stays. After this, there's no component that Vue can link it to.
  await Promise.resolve();

  // Destroyed in the meantime
  if (!document.getElementById(BANNER_ID)) return;

  stopFollowing?.();
  stopFollowing = watch(
    getCulture,
    (culture) => {
      if (culture) setBannerCulture(culture);
    },
    { immediate: true },
  );
}

/** Leave the consent banner in its language, for when it's destroyed */
export function stopFollowingCulture() {
  stopFollowing?.();
}
