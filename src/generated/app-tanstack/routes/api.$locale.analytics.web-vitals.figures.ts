// AUTO-GENERATED from src/analytics/web-vitals/figures/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/analytics/web-vitals/figures",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/analytics/web-vitals/figures/route"),
    ),
  },
});
