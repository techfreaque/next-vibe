// AUTO-GENERATED from src/finance/budgets/variance/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/finance/budgets/variance")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/finance/budgets/variance/route"),
    ),
  },
});
