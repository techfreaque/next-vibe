// AUTO-GENERATED from src/purchasing/vendor-price/[priceId]/update/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/purchasing/vendor-price/$priceId/update",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/purchasing/vendor-price/[priceId]/update/route"),
    ),
  },
});
