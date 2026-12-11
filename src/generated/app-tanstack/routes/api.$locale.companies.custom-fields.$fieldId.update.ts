// AUTO-GENERATED from src/companies/custom-fields/[fieldId]/update/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/companies/custom-fields/$fieldId/update",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/companies/custom-fields/[fieldId]/update/route"),
    ),
  },
});
