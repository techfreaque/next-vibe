// AUTO-GENERATED from src/crm/opportunity/[opportunityId]/lost/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/crm/opportunity/$opportunityId/lost",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/crm/opportunity/[opportunityId]/lost/route"),
    ),
  },
});
