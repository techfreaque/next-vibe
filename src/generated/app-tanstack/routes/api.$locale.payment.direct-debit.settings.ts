// AUTO-GENERATED from src/payment/direct-debit/settings/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/direct-debit/settings",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/direct-debit/settings/route"),
    ),
  },
});
