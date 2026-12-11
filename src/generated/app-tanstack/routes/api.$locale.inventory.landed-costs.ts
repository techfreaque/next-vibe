// AUTO-GENERATED from src/inventory/landed-costs/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/inventory/landed-costs")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/inventory/landed-costs/route"),
    ),
  },
});
