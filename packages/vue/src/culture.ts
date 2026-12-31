import {
  BANNER_ID,
  PAGE_CULTURE,
  setBannerCulture,
} from "@ambitiondev/cookiebot-common";
import { isRef, watch, type MaybeRef } from "vue";

let stopFollowing: (() => void) | undefined;

/**
 * Keep the consent banner in the language of the app. Only a ref and the language
 * of the page can change, so anything else is left alone. The last one is followed.
 *
 * @param culture - Language like `nl`, `page`, or a ref with one of those
 */
export async function followCulture(culture: MaybeRef<string | undefined>) {
  if (culture === PAGE_CULTURE) {
    stopFollowing?.();
    setBannerCulture(culture);
  }

  if (!isRef(culture)) return;

  // Vue stops a watcher when the component that made it is gone, but the banner
  // stays. After this, there's no component that Vue can link it to.
  await Promise.resolve();

  // Destroyed in the meantime
  if (!document.getElementById(BANNER_ID)) return;

  stopFollowing?.();
  stopFollowing = watch(
    culture,
    (value) => {
      if (value) setBannerCulture(value);
    },
    { immediate: true },
  );
}

/** Leave the consent banner in its language, for when it's destroyed */
export function stopFollowingCulture() {
  stopFollowing?.();
}
