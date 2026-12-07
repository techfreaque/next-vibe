// AUTO-GENERATED from src/finance/cash-forecast/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/finance/cash-forecast")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/finance/cash-forecast/route"),
    ),
  },
});
