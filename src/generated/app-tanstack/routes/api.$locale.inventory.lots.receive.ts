// AUTO-GENERATED from src/inventory/lots/receive/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/inventory/lots/receive")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/inventory/lots/receive/route"),
    ),
  },
});
