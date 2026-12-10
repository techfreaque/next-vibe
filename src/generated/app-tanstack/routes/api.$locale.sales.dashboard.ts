// AUTO-GENERATED from src/sales/dashboard/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/sales/dashboard")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sales/dashboard/route"),
    ),
  },
});
