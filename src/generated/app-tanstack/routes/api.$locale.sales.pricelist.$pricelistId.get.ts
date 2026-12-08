// AUTO-GENERATED from src/sales/pricelist/[pricelistId]/get/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/sales/pricelist/$pricelistId/get",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sales/pricelist/[pricelistId]/get/route"),
    ),
  },
});
