import { createFileRoute } from "@tanstack/react-router";

import { VideosPage } from "../../../shared/trackers";

export const Route = createFileRoute("/videos")({ component: VideosPage });
