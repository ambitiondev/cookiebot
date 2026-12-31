export default defineAppConfig({
  github: {
    url: "https://github.com/ambitiondev/cookiebot",
    branch: "main",
    rootDir: "docs",
  },
  ui: {
    colors: {
      // Only for the images on social media, see app.css for the pages
      primary: "indigo",
      // Grays without a tint, like on ambitiondev.io
      neutral: "neutral",
    },
    prose: {
      codeIcon: {
        react: "i-simple-icons-react",
        vite: "i-simple-icons-vite",
      },
    },
  },
});
