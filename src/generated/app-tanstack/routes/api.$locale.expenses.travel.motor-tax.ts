// AUTO-GENERATED from src/expenses/travel/motor-tax/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/expenses/travel/motor-tax")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/expenses/travel/motor-tax/route"),
    ),
  },
});
