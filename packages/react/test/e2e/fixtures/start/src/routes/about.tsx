import { createFileRoute } from "@tanstack/react-router";

import { AboutPage } from "../../../shared/trackers";

export const Route = createFileRoute("/about")({ component: AboutPage });
