export default defineNuxtConfig({
  extends: ["docus"],
  modules: ["@nuxt/content", "@nuxt/icon"],
  content: {
    build: {
      markdown: {
        // Added to the languages of Docus
        highlight: { langs: ["tsx"] },
      },
    },
  },
  site: {
    name: "Cookiebot plugin",
  },
});
