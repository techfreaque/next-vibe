// AUTO-GENERATED from src/crm/opportunity/[opportunityId]/get/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/crm/opportunity/$opportunityId/get",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/crm/opportunity/[opportunityId]/get/route"),
    ),
  },
});
