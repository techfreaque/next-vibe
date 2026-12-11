// AUTO-GENERATED from src/inventory/digital-stock/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/inventory/digital-stock")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/inventory/digital-stock/route"),
    ),
  },
});
