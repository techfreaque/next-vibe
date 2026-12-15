// AUTO-GENERATED from src/credits/public-cap/funnel/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/credits/public-cap/funnel")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/credits/public-cap/funnel/route"),
    ),
  },
});
