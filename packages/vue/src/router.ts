import type { App } from "vue";

const apps = new WeakSet<App>();

/** Let Cookiebot run the marked scripts of the next page after a navigation */
export function runScriptsAfterNavigation(app: App) {
  // There are no scripts to run on the server
  if (typeof window === "undefined" || apps.has(app)) return;

  apps.add(app);

  requestAnimationFrame(() => {
    if (typeof app.config.globalProperties.$router === "object") {
      app.config.globalProperties.$router.afterEach(() => {
        if ("Cookiebot" in window) {
          requestAnimationFrame(() => {
            if (typeof window.Cookiebot?.runScripts === "function") {
              window.Cookiebot.runScripts();
            }
          });
        }
      });
    }
  });
}
