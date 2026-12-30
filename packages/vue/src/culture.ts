import { setBannerCulture } from "@ambitiondev/cookiebot-common";
import { isRef, watch, type MaybeRef } from "vue";

// Per banner script, how to stop following the culture
const followed = new WeakMap<Element, () => void>();

/**
 * Keep the consent banner in the language of the app, for as long as the banner
 * is there. Only a ref can change, so anything else is left alone.
 */
export async function followCulture(
  script: Element,
  culture: MaybeRef<string | undefined>,
) {
  if (!isRef(culture)) return;

  // Vue stops a watcher when the component that made it is gone, but the banner
  // stays. After this, there's no component that Vue can link it to.
  await Promise.resolve();

  if (!script.isConnected || followed.has(script)) return;

  followed.set(
    script,
    watch(
      culture,
      (value) => {
        if (value) setBannerCulture(value);
      },
      { immediate: true },
    ),
  );
}

export function stopFollowingCulture(script: Element) {
  followed.get(script)?.();
  followed.delete(script);
}
