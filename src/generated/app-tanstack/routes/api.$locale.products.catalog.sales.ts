// AUTO-GENERATED from src/products/catalog/sales/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/products/catalog/sales")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/products/catalog/sales/route"),
    ),
  },
});
