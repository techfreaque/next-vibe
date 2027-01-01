// AUTO-GENERATED from src/expenses/travel/orders/[orderId]/withdraw/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/expenses/travel/orders/$orderId/withdraw",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/expenses/travel/orders/[orderId]/withdraw/route"),
    ),
  },
});
