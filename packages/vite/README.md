# @ambitiondev/vite-cookiebot

Vite plugin that adds the Cookiebot consent banner to your HTML. Cookiebot is the very first script on the page, so it can block other scripts until a visitor has given consent.

It works with every framework that uses Vite and an `index.html`, like Vue and React.

## Installation

```bash
npm install @ambitiondev/vite-cookiebot
```

Add the plugin with your Cookiebot ID:

```ts
// vite.config.ts
import { cookiebot } from "@ambitiondev/vite-cookiebot";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [cookiebot({ cookiebotId: "YOUR_COOKIEBOT_ID" })],
});
```

That's all. Your app shows the consent banner now.

## Usage

### Vue and React

Do you want to show the cookie declaration, or a button to change consent? Then also install the package for your framework. It uses the options of the plugin, so you only set them once.

- [`@ambitiondev/vue-cookiebot`](https://www.npmjs.com/package/@ambitiondev/vue-cookiebot)
- [`@ambitiondev/react-cookiebot`](https://www.npmjs.com/package/@ambitiondev/react-cookiebot)

Do you use Nuxt, Next.js or TanStack Start? Then you don't need this plugin. Use [`@ambitiondev/nuxt-cookiebot`](https://www.npmjs.com/package/@ambitiondev/nuxt-cookiebot) or the React package.

### Block scripts before consent

By default, Cookiebot only blocks the scripts that you mark yourself. Set `blockingMode: "auto"` to also block the scripts that Cookiebot found in a scan of your website. Read more about [prior consent](https://vue-nuxt-cookiebot.netlify.app/vite/prior-consent).

### Language

By default, Cookiebot uses the language of the visitor's browser. Set `culture: "page"` to use the `lang` of your `<html>` tag instead. Make sure that your `lang` is right first. Read more about [languages](https://vue-nuxt-cookiebot.netlify.app/vite/i18n).

## Documentation

Read about all options in the [documentation](https://vue-nuxt-cookiebot.netlify.app/vite/installation).

## License

[MIT](https://github.com/ambitiondev/cookiebot/blob/main/LICENSE)
