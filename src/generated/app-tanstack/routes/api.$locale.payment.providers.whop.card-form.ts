// AUTO-GENERATED from src/payment/providers/whop/card-form/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/providers/whop/card-form",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/providers/whop/card-form/route"),
    ),
  },
});
