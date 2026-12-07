// AUTO-GENERATED from src/sales/order/[orderId]/lines/add/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/sales/order/$orderId/lines/add",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sales/order/[orderId]/lines/add/route"),
    ),
  },
});
