// AUTO-GENERATED from src/purchasing/sourcing/requisitions/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/purchasing/sourcing/requisitions/create",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/purchasing/sourcing/requisitions/create/route"),
    ),
  },
});
