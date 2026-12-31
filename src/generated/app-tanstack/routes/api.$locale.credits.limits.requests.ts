// AUTO-GENERATED from src/credits/limits/requests/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/credits/limits/requests")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/credits/limits/requests/route"),
    ),
  },
});
