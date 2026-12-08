// AUTO-GENERATED from src/sales/pricelist/[pricelistId]/item/add/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/sales/pricelist/$pricelistId/item/add",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sales/pricelist/[pricelistId]/item/add/route"),
    ),
  },
});
