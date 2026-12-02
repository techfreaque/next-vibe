// AUTO-GENERATED from src/credits/history/export/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/credits/history/export")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/credits/history/export/route"),
    ),
  },
});
