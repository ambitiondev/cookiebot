import { createFileRoute } from "@tanstack/react-router";
import { use } from "react";

import { DeclarationPage } from "../../../shared/methods";
import { LanguageContext } from "../language";

export const Route = createFileRoute("/declaration")({
  component: () => <DeclarationPage culture={use(LanguageContext)} />,
});
