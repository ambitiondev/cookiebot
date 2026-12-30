import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "../../../shared/trackers";

export const Route = createFileRoute("/")({ component: HomePage });
