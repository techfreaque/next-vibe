// AUTO-GENERATED from src/inventory/bins/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/inventory/bins/create")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/inventory/bins/create/route"),
    ),
  },
});
