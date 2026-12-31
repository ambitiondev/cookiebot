import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "../../../shared/pages";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Home - TanStack Start sandbox" }] }),
  component: HomePage,
});
