// AUTO-GENERATED from src/projects/timesheet/[entryId]/delete/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/projects/timesheet/$entryId/delete",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/projects/timesheet/[entryId]/delete/route"),
    ),
  },
});
