// AUTO-GENERATED from src/crm/stage/reorder/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/crm/stage/reorder")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/crm/stage/reorder/route"),
    ),
  },
});
