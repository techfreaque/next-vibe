// AUTO-GENERATED from src/payment/bill/[billId]/reverse-payment/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/bill/$billId/reverse-payment",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/bill/[billId]/reverse-payment/route"),
    ),
  },
});
