import { ConsentBanner } from "@ambitiondev/react-cookiebot";
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";

import style from "../../../shared/style.css?url";
import { LanguageContext } from "../language";

const getCookiebotId = createServerFn().handler(
  () => process.env.COOKIEBOT_ID ?? "",
);

export const Route = createRootRoute({
  head: () => ({
    links: [{ rel: "stylesheet", href: style }],
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width" },
    ],
  }),
  loader: () => getCookiebotId(),
  staleTime: Infinity,
  component: RootLayout,
});

function RootLayout() {
  const [language, setLanguage] = useState("en");

  return (
    <html lang={language}>
      <head>
        <ConsentBanner
          cookiebotId={Route.useLoaderData()}
          blockingMode="auto"
          culture={language}
        />
        <HeadContent />
      </head>
      <body>
        <nav lang="en">
          <strong>TanStack Start ({language})</strong>
          <Link to="/">Home</Link>
          <Link to="/cookies">Cookies</Link>
          <button type="button" onClick={() => setLanguage("en")}>
            English
          </button>
          <button type="button" lang="nl" onClick={() => setLanguage("nl")}>
            Nederlands
          </button>
        </nav>
        <LanguageContext value={language}>
          <Outlet />
        </LanguageContext>
        <Scripts />
      </body>
    </html>
  );
}
