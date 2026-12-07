// AUTO-GENERATED from src/inventory/stocktake/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/inventory/stocktake/list")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/inventory/stocktake/list/route"),
    ),
  },
});
