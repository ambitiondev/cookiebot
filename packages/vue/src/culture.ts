import { setBannerCulture } from "@ambitiondev/cookiebot-common";
import { isRef, watch, type MaybeRef } from "vue";

import { BANNER_ID } from "./attributes.js";

let stopFollowing: (() => void) | undefined;

/**
 * Keep the consent banner in the language of the app. Only a ref can change, so
 * anything else is left alone. The last ref is followed.
 */
export async function followCulture(culture: MaybeRef<string | undefined>) {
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

export function stopFollowingCulture() {
  stopFollowing?.();
}
