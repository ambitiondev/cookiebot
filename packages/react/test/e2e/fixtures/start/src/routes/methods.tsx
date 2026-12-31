import { createFileRoute } from "@tanstack/react-router";

import { MethodsPage } from "../../../shared/methods";

export const Route = createFileRoute("/methods")({ component: MethodsPage });
