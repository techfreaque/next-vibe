// AUTO-GENERATED from src/sales/sale/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/sales/sale/list")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sales/sale/list/route"),
    ),
  },
});
