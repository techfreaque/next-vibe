// AUTO-GENERATED from src/projects/timesheet/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/projects/timesheet/create")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/projects/timesheet/create/route"),
    ),
  },
});
