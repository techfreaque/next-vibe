// AUTO-GENERATED from src/expenses/repayment/mark-paid/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/expenses/repayment/mark-paid",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/expenses/repayment/mark-paid/route"),
    ),
  },
});
