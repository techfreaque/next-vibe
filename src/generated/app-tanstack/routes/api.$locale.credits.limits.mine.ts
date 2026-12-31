// AUTO-GENERATED from src/credits/limits/mine/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/credits/limits/mine")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/credits/limits/mine/route"),
    ),
  },
});
