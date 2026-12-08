// AUTO-GENERATED from src/crm/opportunity/[opportunityId]/update/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/crm/opportunity/$opportunityId/update",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/crm/opportunity/[opportunityId]/update/route"),
    ),
  },
});
