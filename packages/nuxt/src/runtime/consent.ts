import {
  CONSENT,
  getConsent,
  watchConsent,
  type ICookiebotConsent,
} from "@ambitiondev/cookiebot-common";
import {
  getCurrentInstance,
  getCurrentScope,
  onMounted,
  onScopeDispose,
  shallowRef,
  type ShallowRef,
} from "vue";

/**
 * Composable to read what the visitor allows. Call it in the `setup` of a
 * component, or in a plugin. Nuxt imports it for you. The ref changes together
 * with the consent. On the server, only necessary cookies are allowed.
 *
 * @see https://cookiebot.ambitiondev.io/api/consent
 *
 * @example
 * ```ts
 * const consent = useCookiebotConsent();
 *
 * watch(
 *   () => consent.value.statistics,
 *   (isAllowed) => {
 *     if (isAllowed) startAnalytics();
 *   },
 *   { immediate: true },
 * );
 * ```
 */
export function useCookiebotConsent(): Readonly<ShallowRef<ICookiebotConsent>> {
  const consent = shallowRef<ICookiebotConsent>(CONSENT);
  let stop: (() => void) | undefined;

  function update() {
    consent.value = getConsent();
  }

  function start() {
    update();
    stop = watchConsent(update);
  }

  // A component waits, because its first render has to match the HTML of the server
  if (getCurrentInstance()) onMounted(start);
  else if ("window" in globalThis) start();

  if (getCurrentScope()) onScopeDispose(() => stop?.());

  return consent;
}
