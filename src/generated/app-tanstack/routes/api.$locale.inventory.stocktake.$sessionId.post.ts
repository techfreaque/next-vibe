// AUTO-GENERATED from src/inventory/stocktake/[sessionId]/post/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/inventory/stocktake/$sessionId/post",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/inventory/stocktake/[sessionId]/post/route"),
    ),
  },
});
