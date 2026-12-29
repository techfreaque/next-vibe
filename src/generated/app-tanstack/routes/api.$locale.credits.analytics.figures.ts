// AUTO-GENERATED from src/credits/analytics/figures/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/credits/analytics/figures")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/credits/analytics/figures/route"),
    ),
  },
});
