// AUTO-GENERATED from src/leads/tracking/scrub-stored/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/leads/tracking/scrub-stored",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/leads/tracking/scrub-stored/route"),
    ),
  },
});
