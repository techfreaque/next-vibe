// AUTO-GENERATED from src/payment/customer-notice/renewal-reminder/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/customer-notice/renewal-reminder",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/customer-notice/renewal-reminder/route"),
    ),
  },
});
