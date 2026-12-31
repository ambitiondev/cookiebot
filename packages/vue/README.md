# @ambitiondev/vue-cookiebot

Add the Cookiebot consent banner and cookie declaration to your Vue app. It works with Vue 3.3 and later.

## Installation

```bash
npm install @ambitiondev/vue-cookiebot @ambitiondev/vite-cookiebot
```

Add the [Vite plugin](https://www.npmjs.com/package/@ambitiondev/vite-cookiebot) with your Cookiebot ID:

```ts
// vite.config.ts
import { cookiebot } from "@ambitiondev/vite-cookiebot";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    vue(),
    cookiebot({
      cookiebotId: "YOUR_COOKIEBOT_ID",
    }),
  ],
});
```

That's all. The consent banner shows up, and `useCookiebot()` uses the same options in your components.

> [!WARNING]
> As of version 5, `@ambitiondev/vue-cookiebot/vite` is gone. Install `@ambitiondev/vite-cookiebot`, update this package to version 5 as well, and import `cookiebot` from the new package. The options are the same.

## Usage

### Block scripts before consent

By default, Cookiebot only blocks the scripts that you mark yourself. Set `blockingMode: "auto"` to also block the scripts that Cookiebot found in a scan of your website. Read more about [prior consent](https://vue-nuxt-cookiebot.netlify.app/vue/prior-consent).

### Language

By default, Cookiebot uses the language of the visitor's browser. Set `culture: "page"` to use the `lang` of your `<html>` tag instead. The banner and declaration change with it. Make sure that your `lang` is right first. Read more about [languages](https://vue-nuxt-cookiebot.netlify.app/vue/i18n).

### Cookie declaration

```vue
<script setup lang="ts">
import { useCookiebot } from "@ambitiondev/vue-cookiebot";
import { onMounted, ref } from "vue";

const declaration = ref<HTMLElement | null>(null);
const { cookieDeclaration } = useCookiebot();

onMounted(() => {
  cookieDeclaration(declaration);
});
</script>

<template>
  <div ref="declaration"></div>
</template>
```

## Without the Vite plugin

The Vite plugin adds Cookiebot to your `index.html`. If you use another bundler, or if your backend creates the HTML, you only need `@ambitiondev/vue-cookiebot`. Add its plugin to your Vue app instead:

```ts
import { cookieBot } from "@ambitiondev/vue-cookiebot";
import { createApp } from "vue";

import App from "./App.vue";

const app = createApp(App);

app.use(cookieBot, {
  cookiebotId: "YOUR_COOKIEBOT_ID",
});

app.mount("#app");
```

And show the banner in your root component:

```vue
<script setup lang="ts">
import { useCookiebot } from "@ambitiondev/vue-cookiebot";
import { onMounted } from "vue";

const { consentBanner } = useCookiebot();

onMounted(() => {
  consentBanner();
});
</script>
```

## Documentation

Read about all options and methods in the [documentation](https://vue-nuxt-cookiebot.netlify.app/vue/installation).

## License

[MIT](https://github.com/ambitiondev/cookiebot/blob/main/LICENSE)
