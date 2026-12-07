// AUTO-GENERATED from src/payment/invoice/reminders/policy/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/invoice/reminders/policy",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/invoice/reminders/policy/route"),
    ),
  },
});
