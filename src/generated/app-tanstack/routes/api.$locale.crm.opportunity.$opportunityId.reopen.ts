// AUTO-GENERATED from src/crm/opportunity/[opportunityId]/reopen/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/crm/opportunity/$opportunityId/reopen",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/crm/opportunity/[opportunityId]/reopen/route"),
    ),
  },
});
