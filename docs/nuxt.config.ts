export default defineNuxtConfig({
  extends: ["docus"],
  modules: ["@nuxt/content", "@nuxt/icon"],
  content: {
    build: {
      markdown: {
        highlight: {
          // Added to the languages of Docus
          langs: ["tsx"],
          // The light theme of Nuxt UI is too light to read
          theme: {
            light: "github-light-high-contrast",
            default: "github-light-high-contrast",
            dark: "material-theme-palenight",
          },
        },
      },
    },
  },
  site: {
    name: "Cookiebot plugin",
  },
});
