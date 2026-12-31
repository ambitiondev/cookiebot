import { ConsentBanner } from "@ambitiondev/react-cookiebot";
import Link from "next/link";
import type { ReactNode } from "react";

import "../../../shared/style.css";

interface LayoutProps {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}

export default async function Layout({ children, params }: LayoutProps) {
  const { lang } = await params;

  return (
    <html lang={lang}>
      <head>
        <ConsentBanner
          cookiebotId={process.env.COOKIEBOT_ID ?? ""}
          blockingMode="auto"
          culture={lang}
        />
      </head>
      <body>
        <nav lang="en">
          <strong>Next.js ({lang})</strong>
          <Link href={`/${lang}`}>Home</Link>
          <Link href={`/${lang}/cookies`}>Cookies</Link>
          <Link href="/en">English</Link>
          <Link href="/nl" lang="nl">
            Nederlands
          </Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
