import { nextTick, type App } from "vue";

const apps = new WeakSet<App>();

function runScripts() {
  if (typeof window.Cookiebot?.runScripts === "function") {
    window.Cookiebot.runScripts();
  }
}

/** Let Cookiebot run the marked scripts of the next page after a navigation */
export function runScriptsAfterNavigation(app: App) {
  // There are no scripts to run on the server
  if (typeof window === "undefined" || apps.has(app)) return;

  apps.add(app);

  // Wait until the app has added its router
  setTimeout(() => {
    app.config.globalProperties.$router?.afterEach(async () => {
      // Wait until Vue has rendered the new page. Unhead adds the scripts of
      // useHead() in a timeout after that, so ours has to start later.
      await nextTick();
      setTimeout(runScripts);
    });
  });
}
