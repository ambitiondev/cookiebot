# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [5.1.0](https://github.com/ambitiondev/cookiebot/compare/v5.0.0...v5.1.0) (2026-12-31)


### Features

* **many:** add useCookiebotConsent() to follow the consent of a visitor ([#48](https://github.com/ambitiondev/cookiebot/issues/48)) ([810d6e1](https://github.com/ambitiondev/cookiebot/commit/810d6e1a115522744ad084c8506708d90a04a47b))

## [5.0.0](https://github.com/ambitiondev/cookiebot/compare/v4.0.2...v5.0.0) (2026-12-31)


### ⚠ BREAKING CHANGES

* **many:** The Vite plugin moved from `@ambitiondev/vue-cookiebot/vite` to its own package. Update `@ambitiondev/vue-cookiebot` to version 5, install `@ambitiondev/vite-cookiebot`, and import `cookiebot` from there. The options are the same. `@ambitiondev/vue-cookiebot` now needs Vue 3.3 or later. See the [upgrade guide](https://cookiebot.ambitiondev.io/vite/installation#upgrade-from-version-4).

### Features

* **many:** add React and Vite packages ([#43](https://github.com/ambitiondev/cookiebot/issues/43)) ([815b478](https://github.com/ambitiondev/cookiebot/commit/815b478aab4822b1ad22e4a7e122cd7d95bb3b6d))
* **many:** let the consent banner follow the language of the app ([#42](https://github.com/ambitiondev/cookiebot/issues/42)) ([d6c5ea1](https://github.com/ambitiondev/cookiebot/commit/d6c5ea18a43cae6afbf385f06557f16e358be80c))


### Bug Fixes

* **many:** share logic between Vue and Nuxt in the common package ([#41](https://github.com/ambitiondev/cookiebot/issues/41)) ([d6c5ea1](https://github.com/ambitiondev/cookiebot/commit/d6c5ea18a43cae6afbf385f06557f16e358be80c))
* **nuxt:** keep Cookiebot first without a numeric tagPriority ([#45](https://github.com/ambitiondev/cookiebot/issues/45)) ([b60d811](https://github.com/ambitiondev/cookiebot/commit/b60d811097e232de5b3c96b62f3f33f4716abe02))

## v5.0.0-0

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.2...v5.0.0-0)

### 🚀 Enhancements

- **many:** ⚠️  Add React and Vite packages ([#43](https://github.com/ambitiondev/cookiebot/pull/43))

### 🩹 Fixes

- **many:** Share logic between Vue and Nuxt in the common package ([#41](https://github.com/ambitiondev/cookiebot/pull/41))

### 📖 Documentation

- **many:** Use the new docs URL and the Ambition colors ([#44](https://github.com/ambitiondev/cookiebot/pull/44))

#### ⚠️ Breaking Changes

- **many:** ⚠️  Add React and Vite packages ([#43](https://github.com/ambitiondev/cookiebot/pull/43))

### ❤️ Contributors

- Berrie Nachtweh ([@bnachtweh](https://github.com/bnachtweh))

## v4.0.2

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.1...v4.0.2)

### 🩹 Fixes

- **repo:** Load Cookiebot first so it can block scripts ([#39](https://github.com/ambitiondev/cookiebot/pull/39))

### ❤️ Contributors

- Berrie Nachtweh ([@bnachtweh](https://github.com/bnachtweh))

## v4.0.1

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.1-0...v4.0.1)

## v4.0.1-0

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.0...v4.0.1-0)

### 🩹 Fixes

- **nuxt:** Remove debug log and declare vue as peer dependency ([3ac0b64](https://github.com/ambitiondev/cookiebot/commit/3ac0b64))

### 🤖 CI

- **repo:** Check commit messages with commitlint ([#38](https://github.com/ambitiondev/cookiebot/pull/38))

### ❤️ Contributors

- Berrie Nachtweh ([@bnachtweh](https://github.com/bnachtweh))

## v4.0.0

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v3.2.4...v4.0.0)

### 🚀 Enhancements

- **many:** ⚠️  Migrate to pnpm monorepo ([378e164](https://github.com/ambitiondev/cookiebot/commit/378e164))

#### ⚠️ Breaking Changes

- **many:** ⚠️  Migrate to pnpm monorepo ([378e164](https://github.com/ambitiondev/cookiebot/commit/378e164))

### ❤️ Contributors

- Berrie Nachtweh ([@bnachtweh](https://github.com/bnachtweh))

## v4.0.0-7

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.0-6...v4.0.0-7)

### 🚀 Enhancements

- **nuxt:** Add cookiebot api options ([fa4db0d](https://github.com/ambitiondev/cookiebot/commit/fa4db0d))
- **nuxt:** Add data attributes for cookie declaration ([7ba1cba](https://github.com/ambitiondev/cookiebot/commit/7ba1cba))
- **vue:** Add cookiebot data attributes ([6697ece](https://github.com/ambitiondev/cookiebot/commit/6697ece))

### ✅ Tests

- **vue:** Mount with global settings ([912b754](https://github.com/ambitiondev/cookiebot/commit/912b754))

### 🤖 CI

- **nuxt:** Prepare test envs ([6d8a1fc](https://github.com/ambitiondev/cookiebot/commit/6d8a1fc))

### ❤️ Contributors

- Berrie Nachtweh <info@ambitiondev.io>

## v4.0.0-6

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.0-5...v4.0.0-6)

### 🩹 Fixes

- **vue:** Reset pending states on early returns ([e2a0baf](https://github.com/ambitiondev/cookiebot/commit/e2a0baf))
- **nuxt:** Reset processing state on throw ([de1db05](https://github.com/ambitiondev/cookiebot/commit/de1db05))

### ✅ Tests

- **vue:** Early return branch scenarios ([e271afe](https://github.com/ambitiondev/cookiebot/commit/e271afe))

### ❤️ Contributors

- Berrie Nachtweh <info@ambitiondev.io>

## v4.0.0-5

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.0-4...v4.0.0-5)

### 📦 Build

- **common:** Migrate types ([ed1d34c](https://github.com/ambitiondev/cookiebot/commit/ed1d34c))

### ❤️ Contributors

- Berrie Nachtweh <info@ambitiondev.io>

## v4.0.0-4

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.0-3...v4.0.0-4)

### 🚀 Enhancements

- **nuxt:** Add and destroy cookie declaration ([abe2bbf](https://github.com/ambitiondev/cookiebot/commit/abe2bbf))

### 💅 Refactors

- **common:** Use index files in stead of folder ([10d2e41](https://github.com/ambitiondev/cookiebot/commit/10d2e41))

### 📦 Build

- **common:** Bundle esm version ([43dc68f](https://github.com/ambitiondev/cookiebot/commit/43dc68f))

### ❤️ Contributors

- Berrie Nachtweh <info@ambitiondev.io>

## v4.0.0-3

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.0-2...v4.0.0-3)

### 🩹 Fixes

- **nuxt:** Include script helper ([e2b2cab](https://github.com/ambitiondev/cookiebot/commit/e2b2cab))

### ❤️ Contributors

- Berrie Nachtweh <info@ambitiondev.io>

## v4.0.0-2

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.0-1...v4.0.0-2)

### 🤖 CI

- **nuxt:** Run dev prepare in pipeline ([c053a12](https://github.com/ambitiondev/cookiebot/commit/c053a12))

### ❤️ Contributors

- Berrie Nachtweh <info@ambitiondev.io>

## v4.0.0-1

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v4.0.0-0...v4.0.0-1)

### 🤖 CI

- **release:** Use changelog for release ([182b126](https://github.com/ambitiondev/cookiebot/commit/182b126))

### ❤️ Contributors

- Berrie Nachtweh <info@ambitiondev.io>

## v4.0.0-0

[compare changes](https://github.com/ambitiondev/cookiebot/compare/v3.2.4...v4.0.0-0)

### 🚀 Enhancements

- **many:** Start migration to pnpm monorepo ([eb1197a](https://github.com/ambitiondev/cookiebot/commit/eb1197a))
- **many:** Init test suite ([39e13ac](https://github.com/ambitiondev/cookiebot/commit/39e13ac))
- **nuxt:** Add runtime config support ([ee96c0a](https://github.com/ambitiondev/cookiebot/commit/ee96c0a))
- **vue:** Init composable and plugin ([bd44a20](https://github.com/ambitiondev/cookiebot/commit/bd44a20))

### 🩹 Fixes

- **many:** Update parser options for eslint ([183959b](https://github.com/ambitiondev/cookiebot/commit/183959b))
- **nuxt:** Do not include cookiebot id in config on runtime true ([ab46327](https://github.com/ambitiondev/cookiebot/commit/ab46327))

### 📦 Build

- **many:** Update root scripts ([1d24e7e](https://github.com/ambitiondev/cookiebot/commit/1d24e7e))
- **doc:** Generate command ([336cbc0](https://github.com/ambitiondev/cookiebot/commit/336cbc0))
- **many:** Catalog nuxt version ([b350e87](https://github.com/ambitiondev/cookiebot/commit/b350e87))
- **docs:** Fix vue icon version ([ac16f37](https://github.com/ambitiondev/cookiebot/commit/ac16f37))
- **docs:** Explicitly add content module ([ab31943](https://github.com/ambitiondev/cookiebot/commit/ab31943))
- **vue:** Clean up compiled files ([39e3f4d](https://github.com/ambitiondev/cookiebot/commit/39e3f4d))

### ✅ Tests

- **nuxt:** No auto banner ([51d3b1e](https://github.com/ambitiondev/cookiebot/commit/51d3b1e))
- **vue:** Init suite ([64d5fb2](https://github.com/ambitiondev/cookiebot/commit/64d5fb2))
- **vue:** Remove suite from sandbox ([8814035](https://github.com/ambitiondev/cookiebot/commit/8814035))
- **nuxt:** Add tsconfig ([8c30365](https://github.com/ambitiondev/cookiebot/commit/8c30365))
- **nuxt:** Resolve alias per test project ([fed0368](https://github.com/ambitiondev/cookiebot/commit/fed0368))
- **nuxt:** Resolve alias in fixture apps ([f331157](https://github.com/ambitiondev/cookiebot/commit/f331157))

### 🤖 CI

- **many:** Update commands ([4cff8c8](https://github.com/ambitiondev/cookiebot/commit/4cff8c8))
- **docs:** Generate command ([6dddf03](https://github.com/ambitiondev/cookiebot/commit/6dddf03))
- **many:** Test script ([b98b336](https://github.com/ambitiondev/cookiebot/commit/b98b336))
- **many:** Resolve common module in test suite ([7b88b8a](https://github.com/ambitiondev/cookiebot/commit/7b88b8a))
- **nuxt:** Prepare env after install ([9dcfaff](https://github.com/ambitiondev/cookiebot/commit/9dcfaff))
- **nuxt:** Install playwright chromium ([f5fd34e](https://github.com/ambitiondev/cookiebot/commit/f5fd34e))
- **many:** Initial release workflow ([666a384](https://github.com/ambitiondev/cookiebot/commit/666a384))
- **many:** Correct environment ([de583ef](https://github.com/ambitiondev/cookiebot/commit/de583ef))
- **many:** Only bump release from root ([bc59461](https://github.com/ambitiondev/cookiebot/commit/bc59461))

### ❤️ Contributors

- Berrie Nachtweh <info@ambitiondev.io>

## [3.2.4](https://github.com/ambitiondev/cookiebot/compare/v3.2.4-alpha.0...v3.2.4) (2025-10-16)

**Note:** Version bump only for package cookiebot





## 3.2.4-alpha.0 (2025-10-15)

**Note:** Version bump only for package cookiebot





## [3.2.3](https://github.com/ambitiondev/cookiebot/compare/v3.2.3-alpha.0...v3.2.3) (2025-07-16)

**Note:** Version bump only for package cookiebot





## 3.2.3-alpha.0 (2025-07-16)

**Note:** Version bump only for package cookiebot





## 3.2.2 (2024-10-10)

**Note:** Version bump only for package cookiebot





## 3.2.2-alpha.0 (2024-10-10)

**Note:** Version bump only for package cookiebot





## 3.2.1 (2024-07-16)

**Note:** Version bump only for package cookiebot





## 3.2.1-alpha.1 (2024-07-16)


### Bug Fixes

* **nuxt:** use server head with increased priority on composable ([f240274](https://github.com/ambitiondev/cookiebot/commit/f240274c585a93d3ebee77bf8c40f4612fbb8bf1))





## 3.2.1-alpha.0 (2024-07-04)


### Bug Fixes

* **nuxt:** increase script priority ([e3326b3](https://github.com/ambitiondev/cookiebot/commit/e3326b34b34ae2a1255e8f9549abad14ec10e878))





# 3.2.0 (2024-06-17)


* Merge pull request #16 from ambitiondev/fix/vue-cookiebot-exports ([9999aa4](https://github.com/ambitiondev/cookiebot/commit/9999aa497eced36a9dbc3d36c2c6012f9ff5afe8)), closes [#16](https://github.com/ambitiondev/cookiebot/issues/16) [#15](https://github.com/ambitiondev/cookiebot/issues/15)


### BREAKING CHANGES

* commonJS support dropped





## 3.1.4-alpha.1 (2024-06-17)


### Bug Fixes

* **many:** migrate to esm for better imports ([4f8f4d9](https://github.com/ambitiondev/cookiebot/commit/4f8f4d963de4c74d9e76799c8bf51ab051fdac50))





## 3.1.4-alpha.0 (2024-06-17)


### Bug Fixes

* **vue:** re-add cjs export ([d2e73b3](https://github.com/ambitiondev/cookiebot/commit/d2e73b3f2437cfa0bd5149ca47138ac3a08301c9))





## 3.1.3 (2024-06-17)

**Note:** Version bump only for package cookiebot





## 3.1.3-alpha.0 (2024-06-17)

**Note:** Version bump only for package cookiebot





## 3.1.2 (2024-06-03)

**Note:** Version bump only for package cookiebot





## 3.1.2-alpha.0 (2024-06-03)

**Note:** Version bump only for package cookiebot





## [3.1.1](https://github.com/ambitiondev/cookiebot/compare/v3.1.1-alpha.0...v3.1.1) (2024-05-13)

**Note:** Version bump only for package cookiebot





## [3.1.1-alpha.0](https://github.com/ambitiondev/cookiebot/compare/v3.1.0...v3.1.1-alpha.0) (2024-05-13)

**Note:** Version bump only for package cookiebot





# [3.1.0](https://github.com/ambitiondev/cookiebot/compare/v3.0.2...v3.1.0) (2024-04-22)


### Bug Fixes

* **nuxt:** only execute cb script on client ([2a1bdf4](https://github.com/ambitiondev/cookiebot/commit/2a1bdf4b57b10a44384530754711be34d744084e))
* **nuxt:** only init after hook on client side ([f4e2134](https://github.com/ambitiondev/cookiebot/commit/f4e2134591f3a07593b5742282da24561c63193c))


### Features

* **nuxt:** renew consent ([0d3cece](https://github.com/ambitiondev/cookiebot/commit/0d3cece4cdef79d1b37f1d2a3b39bfcd491fbe33))
* **vue:** renew consent ([d830bb9](https://github.com/ambitiondev/cookiebot/commit/d830bb9cba53c49aa1bf5162c7f0459b76715001))





## [3.0.2](https://github.com/ambitiondev/cookiebot/compare/v3.0.2-alpha.0...v3.0.2) (2024-04-18)


### Bug Fixes

* **sandbox:** correct ref name ([c53d0f8](https://github.com/ambitiondev/cookiebot/commit/c53d0f8787614f98b95ffa5e370c6fba6ec70d4b))





## [3.0.2-alpha.0](https://github.com/ambitiondev/cookiebot/compare/v3.0.1...v3.0.2-alpha.0) (2024-04-17)

**Note:** Version bump only for package cookiebot





## [3.0.1](https://github.com/ambitiondev/cookiebot/compare/v3.0.0...v3.0.1) (2024-02-21)


### Bug Fixes

* **nuxt:** run scripts after route change ([05ca3ed](https://github.com/ambitiondev/cookiebot/commit/05ca3ed2e15b2971a7aa97a959d3fddbddc2450c))
* **vue:** run scripts after route change ([6bd9b73](https://github.com/ambitiondev/cookiebot/commit/6bd9b73fa5636e963de0c62a2a9fbbc17664e829))


## [3.0.1-alpha.0](https://github.com/ambitiondev/cookiebot/compare/v3.0.0...v3.0.1-alpha.0) (2024-02-21)


### Bug Fixes

* **nuxt:** run scripts after route change ([05ca3ed](https://github.com/ambitiondev/cookiebot/commit/05ca3ed2e15b2971a7aa97a959d3fddbddc2450c))
* **vue:** run scripts after route change ([6bd9b73](https://github.com/ambitiondev/cookiebot/commit/6bd9b73fa5636e963de0c62a2a9fbbc17664e829))





# [3.0.0](https://github.com/ambitiondev/cookiebot/compare/v3.0.0-alpha.5...v3.0.0) (2024-02-07)

**Note:** Version bump only for package cookiebot





# [3.0.0-alpha.5](https://github.com/ambitiondev/cookiebot/compare/v3.0.0-alpha.0...v3.0.0-alpha.5) (2024-02-07)

**Note:** Version bump only for package cookiebot





# [3.0.0-alpha.4](https://github.com/ambitiondev/cookiebot/compare/v3.0.0-alpha.3...v3.0.0-alpha.4) (2024-02-05)


### Bug Fixes

* **nuxt:** add common package ([37166cd](https://github.com/ambitiondev/cookiebot/commit/37166cdd986dd481afc11c68285362fa057bdf5f))





# [3.0.0-alpha.2](https://github.com/ambitiondev/cookiebot/compare/v3.0.0-alpha.1...v3.0.0-alpha.2) (2024-02-02)

**Note:** Version bump only for package cookiebot

## [2.0.0](https://github.com/ambitiondev/vue-cookiebot/compare/1.0.1...2.0.0) (2023-12-05)

### ⚠ BREAKING CHANGES

-   **plugin:** Cookiebot ID configuration has been removed from
    composable and is moved to global plugin settings

### Features 🚀

-   **plugin:** add global plugin to store settings ([be5738a](https://github.com/ambitiondev/vue-cookiebot/commit/be5738a067b7bc8e0e1bd280314c6d09eb8dc875))

## [1.0.1](https://github.com/ambitiondev/vue-cookiebot/compare/1.0.0...1.0.1) (2023-11-15)

### Chores / Other 🧹

-   **app:** add correct repo ([584ec23](https://github.com/ambitiondev/vue-cookiebot/commit/584ec23d0c353fa835deb4a1f7a8f4d77fac975f))

## [1.0.0](https://git.netvlies.nl/netvlies/frontend/utility-collection/compare/0.1.1...1.0.0) (2023-11-15)

### Bugfixes 🐛

-   **cookiebot:** prevent synchronous double execution ([8972a06](https://git.netvlies.nl/netvlies/frontend/utility-collection/commit/8972a06c7fe87c3e1080f48cd338d32a1d742273))
-   **scripts:** prevent double script append ([eef36a3](https://git.netvlies.nl/netvlies/frontend/utility-collection/commit/eef36a3c1192dc981d8df115546e246954ad4abd))

### Chores / Other 🧹

-   **app:** upgrade deps ([6cca5c6](https://git.netvlies.nl/netvlies/frontend/utility-collection/commit/6cca5c6dbdd84aeb7ab7ebd8660a1c5535d48ba3))
-   **sandbox:** add route links ([ccf9ef4](https://git.netvlies.nl/netvlies/frontend/utility-collection/commit/ccf9ef4ad51e2b10c3776f5f98a32613bd3222cf))
-   **sandbox:** init env to test changes ([2eff569](https://git.netvlies.nl/netvlies/frontend/utility-collection/commit/2eff56982b03d087bdb7d104962812d21727b529))

## [0.1.1](https://git.netvlies.nl/netvlies/frontend/utility-collection/compare/0.1.0...0.1.1) (2023-08-10)

### Chores / Other 🧹

-   **many:** add lockfile ([790d317](https://git.netvlies.nl/netvlies/frontend/utility-collection/commit/790d3171793b5364ec3d5f08d3f64e6be84a0ae5))
-   **many:** update deps ([3f1af54](https://git.netvlies.nl/netvlies/frontend/utility-collection/commit/3f1af549f07cdab28fe55e48696a7b28bc7ef30e))

## 0.1.0 (2023-04-17)

### Features 🚀

-   **composable:** initial implementation ([bb67862](https://git.netvlies.nl/netvlies/frontend/utility-collection/commit/bb67862ba9080e37347c316dea0d358ff89b7d80))
