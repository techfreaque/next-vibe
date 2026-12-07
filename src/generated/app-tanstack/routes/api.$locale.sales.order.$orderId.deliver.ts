// AUTO-GENERATED from src/sales/order/[orderId]/deliver/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/sales/order/$orderId/deliver",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sales/order/[orderId]/deliver/route"),
    ),
  },
});
