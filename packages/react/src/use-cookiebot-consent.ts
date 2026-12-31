"use client";

import {
  getConsent,
  NO_CONSENT,
  watchConsent,
  type ICookiebotConsent,
} from "@ambitiondev/cookiebot-common";
import { useSyncExternalStore } from "react";

const getServerConsent = () => NO_CONSENT;

/**
 * Hook to read what the visitor allows. The component renders again when that
 * changes. On the server, only necessary cookies are allowed.
 *
 * @see https://cookiebot.ambitiondev.io/api/consent
 *
 * @example
 * ```tsx
 * const { statistics } = useCookiebotConsent();
 *
 * return statistics ? <Analytics /> : null;
 * ```
 */
export const useCookiebotConsent = (): ICookiebotConsent =>
  useSyncExternalStore(watchConsent, getConsent, getServerConsent);
