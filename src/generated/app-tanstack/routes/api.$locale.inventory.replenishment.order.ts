// AUTO-GENERATED from src/inventory/replenishment/order/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/inventory/replenishment/order",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/inventory/replenishment/order/route"),
    ),
  },
});
