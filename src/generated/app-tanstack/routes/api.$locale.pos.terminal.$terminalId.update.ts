// AUTO-GENERATED from src/pos/terminal/[terminalId]/update/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/pos/terminal/$terminalId/update",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/pos/terminal/[terminalId]/update/route"),
    ),
  },
});
