// AUTO-GENERATED from src/payment/direct-debit/mandate/[mandateId]/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/direct-debit/mandate/$mandateId",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/direct-debit/mandate/[mandateId]/route"),
    ),
  },
});
