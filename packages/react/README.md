# @ambitiondev/react-cookiebot

Add the Cookiebot consent banner and cookie declaration to your React app. It works with Next.js, TanStack Start and React without a framework, from React 18.

## Installation

```bash
npm install @ambitiondev/react-cookiebot
```

### Next.js and TanStack Start

You need React 19 for this. In Next.js, it works with the App Router, not with the Pages Router.

Add the banner at the top of the `<head>` in your root layout:

```tsx
import { ConsentBanner } from "@ambitiondev/react-cookiebot";

<head>
  <ConsentBanner cookiebotId="YOUR_COOKIEBOT_ID" />
</head>;
```

### React with Vite

Add the [Vite plugin](https://www.npmjs.com/package/@ambitiondev/vite-cookiebot) instead:

```bash
npm install @ambitiondev/vite-cookiebot
```

```ts
// vite.config.ts
import { cookiebot } from "@ambitiondev/vite-cookiebot";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), cookiebot({ cookiebotId: "YOUR_COOKIEBOT_ID" })],
});
```

That's all. The consent banner shows up, and your other components use the same options.

## Usage

### Block scripts before consent

By default, Cookiebot only blocks the scripts that you mark yourself. Set `blockingMode` to `"auto"` to also block the scripts that Cookiebot found in a scan of your website. Read more about [prior consent](https://vue-nuxt-cookiebot.netlify.app/react/prior-consent).

### Language

By default, Cookiebot uses the language of the visitor's browser. Set `culture` to `"page"` to use the `lang` of your `<html>` tag instead. The banner and declaration change with it. Make sure that your `lang` is right first. Read more about [languages](https://vue-nuxt-cookiebot.netlify.app/react/i18n).

### Cookie declaration

```tsx
import { CookieDeclaration } from "@ambitiondev/react-cookiebot";

export default function CookiesPage() {
  return <CookieDeclaration />;
}
```

### Change consent

```tsx
"use client";

import { useCookiebot } from "@ambitiondev/react-cookiebot";

export function CookieSettings() {
  const { renew } = useCookiebot();

  return (
    <button type="button" onClick={renew}>
      Cookie settings
    </button>
  );
}
```

## Documentation

Read about all options and methods in the [documentation](https://vue-nuxt-cookiebot.netlify.app/react/installation).

## License

[MIT](https://github.com/ambitiondev/cookiebot/blob/main/LICENSE)
