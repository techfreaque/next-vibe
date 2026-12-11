// AUTO-GENERATED from src/purchasing/sourcing/rfqs/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/purchasing/sourcing/rfqs/list",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/purchasing/sourcing/rfqs/list/route"),
    ),
  },
});
