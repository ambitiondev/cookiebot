# @ambitiondev/nuxt-cookiebot

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]
[![Nuxt][nuxt-src]][nuxt-href]

Add Cookiebot consent banner and cookie declaration to your Nuxt app.

## Installation

```bash
npm install @ambitiondev/nuxt-cookiebot
```

Add the module to your `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  modules: ["@ambitiondev/nuxt-cookiebot"],
  cookiebot: {
    cookiebotId: "YOUR_COOKIEBOT_ID",
  },
});
```

The consent banner is shown automatically. Set `autoConsentBanner: false` to control it yourself with `useCookiebot()`.

## Usage

Render the cookie declaration on a page:

```vue
<script setup lang="ts">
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

Read about all options and methods in the [documentation][docs-href].

## License

[MIT](https://github.com/ambitiondev/cookiebot/blob/main/LICENSE)

[npm-version-src]: https://img.shields.io/npm/v/@ambitiondev/nuxt-cookiebot/latest.svg?style=flat&colorA=18181B&colorB=28CF8D
[npm-version-href]: https://www.npmjs.com/package/@ambitiondev/nuxt-cookiebot
[npm-downloads-src]: https://img.shields.io/npm/dm/@ambitiondev/nuxt-cookiebot.svg?style=flat&colorA=18181B&colorB=28CF8D
[npm-downloads-href]: https://npmjs.com/package/@ambitiondev/nuxt-cookiebot
[license-src]: https://img.shields.io/npm/l/@ambitiondev/nuxt-cookiebot.svg?style=flat&colorA=18181B&colorB=28CF8D
[license-href]: https://npmjs.com/package/@ambitiondev/nuxt-cookiebot
[nuxt-src]: https://img.shields.io/badge/Nuxt-18181B?logo=nuxt.js
[nuxt-href]: https://nuxt.com/
[docs-href]: https://vue-nuxt-cookiebot.netlify.app/nuxt/installation
