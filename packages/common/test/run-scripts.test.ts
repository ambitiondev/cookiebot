import { beforeEach, expect, test, vi } from "vitest";

const runScripts = vi.fn();
/** Long enough to be sure that nothing runs, also on a slow computer */
const settle = () => new Promise((resolve) => setTimeout(resolve, 50));
const MARKED = '<script type="text/plain" data-cookieconsent="marketing"></script>';

async function expectRuns(count: number) {
  await vi.waitFor(() => expect(runScripts).toHaveBeenCalledTimes(count));
  await settle();
  expect(runScripts).toHaveBeenCalledTimes(count);
}

// It only starts once, so every test needs a fresh copy
async function start() {
  vi.resetModules();

  const { runNewScripts } = await import("../src/run-scripts");

  runNewScripts();
  runNewScripts();
}

beforeEach(() => {
  document.body.innerHTML = "";
  runScripts.mockClear();
  window.Cookiebot = {
    consented: true,
    runScripts,
  } as unknown as typeof window.Cookiebot;
});

// Every test leaves an observer behind, so this has to be the first one
test("runs what the app adds later, but nothing without consent", async () => {
  await start();
  await expectRuns(0);

  document.body.innerHTML = `<div>${MARKED}${MARKED}</div>`;
  // The app isn't done yet
  await Promise.resolve();
  document.body.insertAdjacentHTML("beforeend", MARKED);
  await expectRuns(1);

  for (const html of [
    "text",
    "<script></script>",
    '<script type="text/plain" data-cookieconsent="ignore"></script>',
  ]) {
    document.body.innerHTML = html;
  }
  await expectRuns(1);

  document.body.innerHTML = '<iframe data-cookieconsent="marketing" data-src="/a"></iframe>';
  await expectRuns(2);

  window.Cookiebot = { ...window.Cookiebot, consented: false } as never;
  document.body.innerHTML = MARKED;
  await expectRuns(2);
});

test("runs what's already on the page", async () => {
  document.body.innerHTML = MARKED;
  await expectRuns(1);
  await start();
  await expectRuns(2);
});

test("does nothing on the server", async () => {
  vi.stubGlobal("document", undefined);
  await expect(start()).resolves.toBeUndefined();
  vi.unstubAllGlobals();
});
