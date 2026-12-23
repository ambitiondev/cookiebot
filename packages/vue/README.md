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
