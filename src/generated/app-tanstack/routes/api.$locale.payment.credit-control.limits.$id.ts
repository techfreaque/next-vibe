// AUTO-GENERATED from src/payment/credit-control/limits/[id]/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/credit-control/limits/$id",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/credit-control/limits/[id]/route"),
    ),
  },
});
