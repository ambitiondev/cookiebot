import { runCookiebotScripts } from "./instance.js";

/** Everything that Cookiebot has to release after consent */
const BLOCKED = [
  'script[type="text/plain"][data-cookieconsent]:not([data-cookieconsent="ignore"])',
  "[data-cookieconsent][data-cookieblock-src]",
  "[data-cookieconsent][data-src]",
].join();

/** Whether something was added that Cookiebot has to release after consent */
const hasBlocked = (node: Node) =>
  (node instanceof Element && node.matches(BLOCKED)) ||
  (node instanceof Element || node instanceof Document
    ? node.querySelector(BLOCKED) !== null
    : false);

let isRunning = false;
let timeout: ReturnType<typeof setTimeout> | undefined;

/** Wait until the app has added everything */
function runLater() {
  timeout ??= setTimeout(() => {
    timeout = undefined;
    runCookiebotScripts();
  });
}

/**
 * Let Cookiebot run the marked scripts that the app adds, like those of the next
 * page. This works with every router, because it looks at the page itself.
 */
export function runNewScripts() {
  if (isRunning || typeof document === "undefined") return;
  isRunning = true;

  // Cookiebot can be done before the app has added its first page
  if (hasBlocked(document)) runLater();

  new MutationObserver((records) => {
    if (records.some(({ addedNodes }) => Array.from(addedNodes).some(hasBlocked)))
      runLater();
  }).observe(document, { childList: true, subtree: true });
}
