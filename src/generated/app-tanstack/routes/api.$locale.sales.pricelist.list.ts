// AUTO-GENERATED from src/sales/pricelist/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/sales/pricelist/list")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sales/pricelist/list/route"),
    ),
  },
});
