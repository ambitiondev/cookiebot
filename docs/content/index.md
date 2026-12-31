---
navigation: false
seo:
  title: Welcome to the Cookiebot plugin documentation
  description: Easily integrate Cookiebot into your Vue, Nuxt, React or Vite application, also with Next.js and TanStack Start. Manage cookies and consent efficiently while staying compliant with privacy regulations.
---

::u-page-hero
#title
Use the power of Cookiebot in your application.

#description
Easily integrate Cookiebot into your Vue, Nuxt, React or Vite application, also with Next.js and TanStack Start. Manage cookies and consent efficiently while staying compliant with privacy regulations.

#links
  :::u-button
  ---
  color: neutral
  size: xl
  to: /getting-started/introduction
  trailing-icon: i-lucide-arrow-right   
  ---
  Get started
  :::

  :::u-button
  ---
  color: neutral
  icon: simple-icons-github
  size: xl
  target: _blank
  to: https://github.com/ambitiondev/cookiebot
  variant: outline
  ---
  Star on GitHub
  :::
::

::u-page-section
---
orientation: horizontal
---
:::code-group

```typescript [vue]
import { cookiebot } from '@ambitiondev/vite-cookiebot';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    vue(),
    cookiebot({
      cookiebotId: 'COOKIEBOT_ID_HERE',
    }),
  ],
});
```

```typescript [nuxt]
export default defineNuxtConfig({
  modules: ["@ambitiondev/nuxt-cookiebot"],
  cookiebot: {
    cookiebotId: 'COOKIEBOT_ID_HERE',
  },
});
```

```tsx [react]
import { ConsentBanner } from '@ambitiondev/react-cookiebot';

// At the top of the <head> in Next.js and TanStack Start
<ConsentBanner cookiebotId="COOKIEBOT_ID_HERE" />
```

```typescript [vite]
import { cookiebot } from '@ambitiondev/vite-cookiebot';
import { defineConfig } from 'vite';

// For React, Vue and every other app with an index.html
export default defineConfig({
  plugins: [
    cookiebot({
      cookiebotId: 'COOKIEBOT_ID_HERE',
    }),
  ],
});
```
:::
#title
Easy setup and configuration

#description
Integrating Cookiebot is a breeze. There's a package for Vue, one for Nuxt, and one for React, Next.js and TanStack Start. The Vite plugin works with every app that has an `index.html`.
::

::u-page-section
#title
Shipped with awesome features

#features
  :::u-page-feature
  ---
  icon: i-lucide-blocks
  ---
  #title
  Made for [Vue, Nuxt, React and Vite]{.text-primary}
  
  #description
  In Nuxt, Next.js and TanStack Start, the server adds Cookiebot to your HTML. For Vue and React without a server, the Vite plugin adds it to your `index.html`. So Cookiebot can block other scripts until a visitor has given consent.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-settings
  ---
  #title
  Highly configurable
  
  #description
  Set your options once: in your Nuxt or Vite config, with `app.use()` in Vue, or on `<ConsentBanner>` in React. Need something else in one place? Pass other options to `useCookiebot()` in Vue, Nuxt or React.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-languages
  to: /api/options#culture
  ---
  #title
  Support for i18n
  
  #description
  Let the banner and cookie declaration follow the language of your Vue, Nuxt or React app, with any i18n library. Nuxt uses the locale of `@nuxtjs/i18n` by default. With Vite, Cookiebot can start in the `lang` of your `index.html`.
  :::
::
