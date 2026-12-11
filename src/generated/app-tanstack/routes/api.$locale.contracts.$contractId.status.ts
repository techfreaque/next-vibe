// AUTO-GENERATED from src/contracts/[contractId]/status/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contracts/$contractId/status",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contracts/[contractId]/status/route"),
    ),
  },
});
