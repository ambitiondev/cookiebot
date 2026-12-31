declare global {
  interface Window {
    Cookiebot?: ICookiebotInstance;
    CookieConsent?: unknown;
    CookieConsentDialog?: { visible?: boolean };
  }
}

/**
 * What `useCookiebot()` returns, which is the same in Vue, Nuxt and React.
 * `Target` is what the framework uses to point to an element.
 */
export interface ICookiebotMethods<Target> {
  /**
   * Show the consent banner. Does nothing if it's already on the page, and it
   * stays closed if the visitor has already answered. Use `renew()` to open it
   * then.
   */
  consentBanner: () => Promise<void>;
  /**
   * Add the cookie declaration to an element.
   *
   * @param target - Element that Cookiebot has to fill, or a ref to it
   */
  cookieDeclaration: (target: Target) => Promise<void>;
  /**
   * Remove the consent banner from the page. The visitor keeps their consent.
   * It doesn't close a banner that is open.
   */
  destroyConsentBanner: () => Promise<void>;
  /**
   * Remove the cookie declaration from an element.
   *
   * @param target - Element that was passed to `cookieDeclaration()`, or a ref to it
   */
  destroyCookieDeclaration: (target: Target) => Promise<void>;
  /** Open the consent banner again, so the visitor can change their consent. */
  renew: () => void;
  /** Remove the consent banner and load it again. */
  resetConsentBanner: () => Promise<void>;
}

/**
 * The API of Cookiebot itself, on `window.Cookiebot`.
 *
 * @see https://www.cookiebot.com/en/developer/
 */
export interface ICookiebotInstance {
  /** What the visitor has given consent for */
  consent: ICookiebotConsentProps;
  /** Whether the visitor has accepted cookies */
  consented: boolean;
  /** Whether the visitor has declined cookies */
  declined: boolean;
  /** Whether the visitor has answered, now or during an earlier visit */
  hasResponse: boolean;
  /** Whether the browser of the visitor asks websites not to track */
  doNotTrack: boolean;
  /** Which privacy laws apply to the visitor */
  regulations: ICookiebotRegulations;
  /** Show the consent banner */
  show: () => void;
  /** Hide the consent banner */
  hide: () => void;
  /** Show the consent banner again, so the visitor can change their consent */
  renew: () => void;
  /** Load a script, and call the function when it's done */
  getScript: (url: string, async: boolean, callback: () => void) => void;
  /** Run the scripts that were waiting for consent */
  runScripts: () => void;
  /** Withdraw the consent of the visitor */
  withdraw: () => void;
  /** Save the consent of the visitor without the banner, per category */
  submitCustomConsent: (
    optinPreferences: boolean,
    optinStatistics: boolean,
    optinMarketing: boolean,
  ) => void;
}

/** Which privacy laws apply to the visitor */
export interface ICookiebotRegulations {
  ccpaApplies: boolean;
  gdprApplies: boolean;
  lgpdApplies: boolean;
}

/** What the visitor has given consent for */
export interface ICookiebotConsentProps {
  marketing: boolean;
  method: "explicit" | "implied" | null;
  necessary: boolean;
  preferences: boolean;
  stamp: string;
  statistics: boolean;
}

/** How Cookiebot blocks scripts before consent */
export type TCookiebotBlockingMode = "auto" | "none";

/** How the visitor gives consent */
export type TCookiebotLevel = "implied" | "strict";

/** Which choices the consent banner shows */
export type TCookiebotConsentDialogType =
  | "optin"
  | "optout"
  | "optinout"
  | "leveloptin"
  | "inlineoptin"
  | "optionaloptin";

/** How Cookiebot has to behave. All of them have a default. */
export interface ICookiebotOptions {
  /**
   * Defines if Cookiebot should automatically block all cookies until a user has consented, value: “auto”.
   * If not, (value: “none”) cookie-setting scripts should manually be marked up as described in our
   * manual implementation guide. If you omit this attribute, behavior will equal value: “none”.
   */
  blockingMode: TCookiebotBlockingMode;
  /**
   * Google Consent Mode. Cookiebot supports it by default. Pass `false` or
   * `"disabled"` to turn it off.
   */
  consentmode: boolean | "disabled";
  /**
   * The language of Cookiebot, like `nl`. Use `page` to follow the language of
   * your page, which is the `lang` of your `<html>` tag. By default, Cookiebot
   * uses the language of the browser, or the locale of `@nuxtjs/i18n` in Nuxt.
   */
  culture: string;
  /**
   * Overrides the default consent method with one of the following values: “implied”, “strict”
   */
  level: TCookiebotLevel;
  /**
   * Overrides the default dialog type with one of the following values:
   * “optin”, “optout”, “optinout”, “leveloptin”, “inlineoptin”, “optionaloptin”
   */
  type: TCookiebotConsentDialogType;
}

/** The options with the Cookiebot ID, for where you set up Cookiebot */
export interface ICookiebotPluginOptions extends Partial<ICookiebotOptions> {
  /**
   * Your Cookiebot ID found in the Cookiebot admin interface.
   */
  cookiebotId: string;
}

/** All options for a script tag, where none of them are required */
export interface ICookiebotScriptOptions
  extends Partial<ICookiebotPluginOptions> {
  /** For apps with a Content Security Policy that uses a nonce */
  nonce?: string;
}
