// AUTO-GENERATED from src/payment/processor/[transactionId]/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/processor/$transactionId",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/processor/[transactionId]/route"),
    ),
  },
});
