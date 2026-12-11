// AUTO-GENERATED from src/purchasing/sourcing/vendor-performance/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/purchasing/sourcing/vendor-performance",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/purchasing/sourcing/vendor-performance/route"),
    ),
  },
});
