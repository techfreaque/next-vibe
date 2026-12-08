// AUTO-GENERATED from src/sales/pricelist/[pricelistId]/update/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/sales/pricelist/$pricelistId/update",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sales/pricelist/[pricelistId]/update/route"),
    ),
  },
});
