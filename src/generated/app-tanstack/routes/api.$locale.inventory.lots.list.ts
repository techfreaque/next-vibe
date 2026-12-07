// AUTO-GENERATED from src/inventory/lots/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/inventory/lots/list")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/inventory/lots/list/route"),
    ),
  },
});
