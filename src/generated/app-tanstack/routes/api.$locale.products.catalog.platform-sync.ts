// AUTO-GENERATED from src/products/catalog/platform-sync/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/products/catalog/platform-sync",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/products/catalog/platform-sync/route"),
    ),
  },
});
