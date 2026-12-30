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

import { BodyTrackers, HeadTrackers } from "../../../shared/trackers";
import { LanguageContext } from "../language";

const getConfig = createServerFn().handler(() => ({
  cookiebotId: process.env.TEST_COOKIEBOT_ID ?? "",
  blockingMode: process.env.TEST_BLOCKING_MODE as "auto" | "none",
  culture: process.env.TEST_CULTURE,
  hasBanner: process.env.TEST_BANNER !== "false",
}));

export const Route = createRootRoute({
  loader: () => getConfig(),
  staleTime: Infinity,
  component: RootLayout,
});

function RootLayout() {
  const { hasBanner, ...options } = Route.useLoaderData();
  const [language, setLanguage] = useState("en");

  return (
    <html lang={language}>
      <head>
        {hasBanner && <ConsentBanner {...options} culture={options.culture ?? language} />}
        <HeadContent />
        <HeadTrackers />
      </head>
      <body>
        <nav>
          <Link to="/">Home</Link> <Link to="/about">About</Link>{" "}
          <Link to="/videos">Videos</Link>{" "}
          <Link to="/methods">Methods</Link>{" "}
          <Link to="/declaration">Declaration</Link>{" "}
          <button onClick={() => setLanguage("nl")}>nl</button>
        </nav>
        <LanguageContext value={options.culture ?? language}>
          <Outlet />
        </LanguageContext>
        <BodyTrackers />
        <Scripts />
      </body>
    </html>
  );
}
