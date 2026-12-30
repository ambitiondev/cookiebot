import { ConsentBanner } from "@ambitiondev/react-cookiebot";
import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { BodyTrackers, HeadTrackers } from "../../../shared/trackers";

interface LayoutProps {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}

export default async function Layout({ children, params }: LayoutProps) {
  // Reads the environment when a page is opened, not during the build
  await connection();

  const { lang } = await params;

  return (
    <html lang={lang}>
      <head>
        {process.env.TEST_BANNER !== "false" && (
          <ConsentBanner
            cookiebotId={process.env.TEST_COOKIEBOT_ID ?? ""}
            blockingMode={process.env.TEST_BLOCKING_MODE as "auto" | "none"}
            culture={process.env.TEST_CULTURE ?? lang}
          />
        )}
        <HeadTrackers />
      </head>
      <body>
        <nav>
          <Link href={`/${lang}`}>Home</Link>{" "}
          <Link href={`/${lang}/about`}>About</Link>{" "}
          <Link href={`/${lang}/videos`}>Videos</Link>{" "}
          <Link href={`/${lang}/methods`}>Methods</Link>{" "}
          <Link href={`/${lang}/declaration`}>Declaration</Link>{" "}
          <Link href="/nl">nl</Link> <Link href="/nl/declaration">nl page</Link>
        </nav>
        {children}
        <BodyTrackers />
      </body>
    </html>
  );
}
