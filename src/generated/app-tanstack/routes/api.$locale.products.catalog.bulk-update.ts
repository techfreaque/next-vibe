// AUTO-GENERATED from src/products/catalog/bulk-update/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/products/catalog/bulk-update",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/products/catalog/bulk-update/route"),
    ),
  },
});
