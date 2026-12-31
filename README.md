<p align="center">
  <a href="https://vue-nuxt-cookiebot.netlify.app/" target="_blank">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/public/logo-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="docs/public/logo-light.svg" />
      <img alt="Cookiebot" src="docs/public/logo.svg" width="60" />
    </picture>
  </a>
</p>

<h1 align="center">Cookiebot for Vue, Nuxt, React and Vite</h1>

This repo contains the Cookiebot packages for Vue, Nuxt and React. The React package also works with Next.js and TanStack Start. The Vite plugin adds Cookiebot to every app with Vite, also without one of these frameworks.

### Documentation

Documentation on installation and usage is available [here][docs-href]

### Packages

| Project   | Package                                          | Version                                                                                            | Downloads                                                                                      |            Docs            |
| --------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | :------------------------: |
| **Vue**   | [`@ambitiondev/vue-cookiebot`][vue-npm-href]     | [![version](https://img.shields.io/npm/v/@ambitiondev/vue-cookiebot/latest.svg)][vue-npm-href]     | [![downloads](https://img.shields.io/npm/dm/@ambitiondev/vue-cookiebot.svg)][vue-npm-href]     |  [`Visit docs`][vue-docs]  |
| **Nuxt**  | [`@ambitiondev/nuxt-cookiebot`][nuxt-npm-href]   | [![version](https://img.shields.io/npm/v/@ambitiondev/nuxt-cookiebot/latest.svg)][nuxt-npm-href]   | [![downloads](https://img.shields.io/npm/dm/@ambitiondev/nuxt-cookiebot.svg)][nuxt-npm-href]   | [`Visit docs`][nuxt-docs]  |
| **React** | [`@ambitiondev/react-cookiebot`][react-npm-href] | [![version](https://img.shields.io/npm/v/@ambitiondev/react-cookiebot/latest.svg)][react-npm-href] | [![downloads](https://img.shields.io/npm/dm/@ambitiondev/react-cookiebot.svg)][react-npm-href] | [`Visit docs`][react-docs] |
| **Vite**  | [`@ambitiondev/vite-cookiebot`][vite-npm-href]   | [![version](https://img.shields.io/npm/v/@ambitiondev/vite-cookiebot/latest.svg)][vite-npm-href]   | [![downloads](https://img.shields.io/npm/dm/@ambitiondev/vite-cookiebot.svg)][vite-npm-href]   | [`Visit docs`][vite-docs]  |

[vue-npm-version-src]: https://img.shields.io/npm/v/@ambitiondev/vue-cookiebot/latest.svg?style=flat&colorA=18181B&colorB=28CF8D
[vue-npm-href]: https://www.npmjs.com/package/@ambitiondev/vue-cookiebot
[vue-npm-downloads-src]: https://img.shields.io/npm/dm/@ambitiondev/vue-cookiebot.svg?style=flat&colorA=18181B&colorB=28CF8D
[vue-npm-downloads-href]: https://npmjs.com/package/@ambitiondev/vue-cookiebot
[vue-docs]: https://vue-nuxt-cookiebot.netlify.app/vue/installation
[nuxt-npm-version-src]: https://img.shields.io/npm/v/@ambitiondev/nuxt-cookiebot/latest.svg?style=flat&colorA=18181B&colorB=28CF8D
[nuxt-npm-href]: https://www.npmjs.com/package/@ambitiondev/nuxt-cookiebot
[nuxt-npm-downloads-src]: https://img.shields.io/npm/dm/@ambitiondev/nuxt-cookiebot.svg?style=flat&colorA=18181B&colorB=28CF8D
[nuxt-npm-downloads-href]: https://npmjs.com/package/@ambitiondev/nuxt-cookiebot
[nuxt-docs]: https://vue-nuxt-cookiebot.netlify.app/nuxt/installation
[react-npm-version-src]: https://img.shields.io/npm/v/@ambitiondev/react-cookiebot/latest.svg?style=flat&colorA=18181B&colorB=28CF8D
[react-npm-href]: https://www.npmjs.com/package/@ambitiondev/react-cookiebot
[react-npm-downloads-src]: https://img.shields.io/npm/dm/@ambitiondev/react-cookiebot.svg?style=flat&colorA=18181B&colorB=28CF8D
[react-npm-downloads-href]: https://npmjs.com/package/@ambitiondev/react-cookiebot
[react-docs]: https://vue-nuxt-cookiebot.netlify.app/react/installation
[vite-npm-version-src]: https://img.shields.io/npm/v/@ambitiondev/vite-cookiebot/latest.svg?style=flat&colorA=18181B&colorB=28CF8D
[vite-npm-href]: https://www.npmjs.com/package/@ambitiondev/vite-cookiebot
[vite-npm-downloads-src]: https://img.shields.io/npm/dm/@ambitiondev/vite-cookiebot.svg?style=flat&colorA=18181B&colorB=28CF8D
[vite-npm-downloads-href]: https://npmjs.com/package/@ambitiondev/vite-cookiebot
[vite-docs]: https://vue-nuxt-cookiebot.netlify.app/vite/installation
[docs-href]: https://vue-nuxt-cookiebot.netlify.app

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

Every package has a sandbox to try your changes in. Install and build this first, in the root of the repo:

```bash
pnpm install
pnpm --filter @ambitiondev/cookiebot-common run build
```

Then start a sandbox:

| Sandbox         | Command                                                                 |
| --------------- | ----------------------------------------------------------------------- |
| Nuxt            | `pnpm --filter @ambitiondev/nuxt-cookiebot run dev`                     |
| Next.js         | `pnpm --filter @ambitiondev/react-cookiebot run dev:next`               |
| TanStack Start  | `pnpm --filter @ambitiondev/react-cookiebot run dev:start`              |
| Vue (no plugin) | `pnpm install --ignore-workspace && pnpm dev` in `packages/vue/sandbox` |
| React with Vite | `pnpm --filter @ambitiondev/vite-cookiebot run dev:react`               |
| Vue with Vite   | `pnpm --filter @ambitiondev/vite-cookiebot run dev:vue`                 |

Copy the example of the `.env` file in the folder of the sandbox, and add your Cookiebot ID. Next.js and TanStack Start share the one in `packages/react/sandboxes`, and the sandboxes with the Vite plugin the one in `packages/vite/sandboxes`.
