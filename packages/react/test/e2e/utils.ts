import { spawn } from "node:child_process";
import { createServer as createProxy } from "node:http";
import { createServer, type AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll } from "vitest";

import { fakeBanner, fakeDeclaration } from "./fake-cookiebot";

declare global {
  interface Window {
    /** Accept or decline everything, or accept one category */
    __answer: (answer: boolean | "statistics") => void;
    __calls: { load: number; renew: number; runScripts: number; show: number };
    /** The language that Cookiebot started with */
    __firstCulture?: string;
    /** Names of the scripts that ran, in order */
    __ran: string[];
    /** Whether the visitor gave consent on an earlier visit */
    __returning: boolean;
    __track: (name: string) => void;
  }
}

export const COOKIEBOT_ID = "11111111-2222-3333-4444-555555555555";
export const BANNER = "#AppCookiebotConsentBanner";
export const DIALOG = "#CybotCookiebotDialog";

export type App = "Next.js" | "TanStack Start";
export const APPS: App[] = ["Next.js", "TanStack Start"];

const commands: Record<App, { directory: string; args: string[] }> = {
  "Next.js": { directory: "next", args: ["next/dist/bin/next", "start"] },
  "TanStack Start": {
    directory: "start",
    args: ["vite/bin/vite.js", "preview", "--strictPort"],
  },
};

async function getFreePort() {
  const server = createServer();

  await new Promise<void>((resolve) => server.listen(0, resolve));

  const { port } = server.address() as AddressInfo;

  await new Promise((resolve) => server.close(resolve));

  return port;
}

async function startServer(app: App, env: Record<string, string>) {
  const { args, directory } = commands[app];
  const port = await getFreePort();
  const cwd = fileURLToPath(new URL(`./fixtures/${directory}`, import.meta.url));
  const [file, ...rest] = args;
  const script = fileURLToPath(
    new URL(`../../node_modules/${file}`, import.meta.url),
  );
  const server = spawn("node", [script, ...rest, "--port", String(port)], {
    cwd,
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
      NODE_ENV: "production",
      TEST_COOKIEBOT_ID: COOKIEBOT_ID,
      ...env,
    },
  });
  let output = "";

  server.stderr.on("data", (data) => (output += data));

  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) break;
    if (await fetch(`http://localhost:${port}`).catch(() => undefined)) {
      return { server, url: `http://localhost:${port}` };
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  server.kill();
  throw new Error(`${app} didn't start: ${output}`);
}

/** Stops halfway the HTML for a moment, after the tag of a script of the app */
async function startSlowProxy(url: string) {
  const APP_SCRIPT = /<script[^>]*>(?=\(?self\.(__next_|\$_TSR|\$R))/;
  const proxy = createProxy(async (request, response) => {
    const answer = await fetch(new URL(request.url ?? "", url));
    const type = answer.headers.get("content-type") ?? "";

    response.setHeader("content-type", type);
    if (!type.includes("text/html")) {
      return response.end(Buffer.from(await answer.arrayBuffer()));
    }

    const html = await answer.text();
    const match = APP_SCRIPT.exec(html);

    if (!match) throw new Error("No script of the app in the HTML");

    const end = match.index + match[0].length;

    response.write(html.slice(0, end));
    setTimeout(() => response.end(html.slice(end)), 500);
  });

  await new Promise<void>((resolve) => proxy.listen(0, resolve));

  const { port } = proxy.address() as AddressInfo;

  return { proxy, url: `http://localhost:${port}` };
}

/** Start an app and a browser for all tests of a `describe()` */
export function setup(app: App, env: Record<string, string> = {}) {
  let browser: Browser;
  let started: Awaited<ReturnType<typeof startServer>>;

  beforeAll(async () => {
    [browser, started] = await Promise.all([
      chromium.launch(),
      startServer(app, env),
    ]);
  });
  afterAll(async () => {
    started.server.kill();
    await browser.close();
  });

  const getUrl = (path: string, origin = started.url) =>
    `${origin}${app === "Next.js" ? "/en" : ""}${path}`;

  return {
    async getHtml(path = "/") {
      const response = await fetch(getUrl(path));

      if (!response.ok) throw new Error(`Status ${response.status} for ${path}`);

      return response.text();
    },

    /**
     * Open a page with trackers that register themselves and set a cookie.
     * Cookiebot answers slower than the trackers, so it can only be first if they
     * wait for it. `inParts` splits the HTML in the middle of a script of the app.
     */
    async open(path = "/", { inParts = false, returning = false, slow = false } = {}) {
      const page = await browser.newPage();
      const errors: string[] = [];

      page.on("pageerror", ({ message }) => errors.push(message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.addInitScript((returning) => {
        window.__returning = returning;
        window.__calls = { load: 0, renew: 0, runScripts: 0, show: 0 };
        window.__ran = [];
        window.__track = (name) => {
          window.__ran.push(name);
          document.cookie = `${name}=1`;
        };
      }, returning);
      if (slow) {
        // React starts after Cookiebot has shown the banner
        await page.route(/\/(_next\/static|assets)\//, async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          await route.continue();
        });
      }
      await page.route("https://tracker.test/**", (route) => {
        const name = new URL(route.request().url()).pathname.slice(1, -3);

        return route.fulfill({
          contentType: "text/javascript",
          body: `window.__track("${name}")`,
        });
      });
      await page.route(/^https:\/\/consent(cdn)?\.cookiebot\.com\//, async (route) => {
        const isBanner = route.request().url().endsWith("/uc.js");

        if (isBanner) await new Promise((resolve) => setTimeout(resolve, 200));
        await route.fulfill({
          contentType: "text/javascript",
          body: isBanner
            ? fakeBanner
            : route.request().url().endsWith("/cd.js")
              ? fakeDeclaration
              : "",
        });
      });

      const slowProxy = inParts ? await startSlowProxy(started.url) : undefined;

      await page.goto(getUrl(path, slowProxy?.url), { waitUntil: "networkidle" });
      if (slowProxy) page.on("close", () => slowProxy.proxy.close());

      return { errors, page };
    },
  };
}

/** Go to another page of the app, without loading the document again */
export async function navigate(page: Page, name: string) {
  await page.getByRole("link", { name, exact: true }).click();
  await page.getByRole("heading", { name }).waitFor({ timeout: 3000 });
}

/** The scripts that ran, after giving late ones a moment to show up */
export async function getRanScripts(page: Page) {
  await page.waitForTimeout(400);

  return page.evaluate(() => window.__ran);
}

export async function switchLanguage(page: Page) {
  await page.getByText("nl", { exact: true }).click();
  await page.waitForFunction(() => document.documentElement.lang === "nl");
  await page.waitForTimeout(200);
}
