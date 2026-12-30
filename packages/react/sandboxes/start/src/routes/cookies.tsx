import { createFileRoute } from "@tanstack/react-router";
import { useContext } from "react";

import { CookiesPage } from "../../../shared/pages";
import { LanguageContext } from "../language";

export const Route = createFileRoute("/cookies")({
  head: () => ({ meta: [{ title: "Cookies - TanStack Start sandbox" }] }),
  component: Page,
});

function Page() {
  return <CookiesPage language={useContext(LanguageContext)} />;
}
