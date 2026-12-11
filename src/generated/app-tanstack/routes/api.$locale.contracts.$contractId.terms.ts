// AUTO-GENERATED from src/contracts/[contractId]/terms/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contracts/$contractId/terms",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contracts/[contractId]/terms/route"),
    ),
  },
});
