// AUTO-GENERATED from src/projects/timesheet/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/projects/timesheet/list")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/projects/timesheet/list/route"),
    ),
  },
});
