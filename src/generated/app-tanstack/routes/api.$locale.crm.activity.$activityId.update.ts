// AUTO-GENERATED from src/crm/activity/[activityId]/update/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/crm/activity/$activityId/update",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/crm/activity/[activityId]/update/route"),
    ),
  },
});
