import {
  getConsent,
  NO_CONSENT,
  watchConsent,
  type ICookiebotConsent,
} from "@ambitiondev/cookiebot-common";
import { onMounted, onUnmounted, shallowRef, type ShallowRef } from "vue";

/**
 * Composable to read what the visitor allows. Call it in the `setup` of a component.
 * The ref changes together with the consent. On the server, only necessary
 * cookies are allowed.
 *
 * @see https://cookiebot.ambitiondev.io/api/consent
 *
 * @example
 * ```ts
 * const consent = useCookiebotConsent();
 *
 * watchEffect(() => {
 *   if (consent.value.statistics) startAnalytics();
 * });
 * ```
 */
export function useCookiebotConsent(): Readonly<ShallowRef<ICookiebotConsent>> {
  const consent = shallowRef(NO_CONSENT);
  let stop: (() => void) | undefined;

  function update() {
    consent.value = getConsent();
  }

  // Not earlier, because the first render has to match the HTML of the server
  onMounted(() => {
    update();
    stop = watchConsent(update);
  });
  onUnmounted(() => stop?.());

  return consent;
}
