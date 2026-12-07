// AUTO-GENERATED from src/finance/treasury/debt/[facilityId]/post-instalment/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/finance/treasury/debt/$facilityId/post-instalment",
)({
  server: {
    handlers: wrapNextApiRoute(
      () =>
        import("@/finance/treasury/debt/[facilityId]/post-instalment/route"),
    ),
  },
});
