// AUTO-GENERATED from src/finance/audit-controls/[findingId]/resolve/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/finance/audit-controls/$findingId/resolve",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/finance/audit-controls/[findingId]/resolve/route"),
    ),
  },
});
