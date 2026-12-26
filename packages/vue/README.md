# @ambitiondev/vue-cookiebot

Add the Cookiebot consent banner and cookie declaration to your Vue 3 app.

## Installation

```bash
npm install @ambitiondev/vue-cookiebot
```

Register the plugin with your Cookiebot ID:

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

## Usage

### Consent banner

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

### Block scripts before consent

By default, Cookiebot only blocks the scripts that you mark yourself. To automatically block the scripts that Cookiebot found in a scan of your website as well, add the Vite plugin. It puts Cookiebot before all other scripts:

```ts
import { cookiebot } from "@ambitiondev/vue-cookiebot/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    vue(),
    cookiebot({
      cookiebotId: "YOUR_COOKIEBOT_ID",
      blockingMode: "auto",
    }),
  ],
});
```

Read more about [prior consent](https://vue-nuxt-cookiebot.netlify.app/vue/prior-consent).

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

## Documentation

Read about all options and methods in the [documentation](https://vue-nuxt-cookiebot.netlify.app/vue/installation).

## License

[MIT](https://github.com/ambitiondev/cookiebot/blob/main/LICENSE)
