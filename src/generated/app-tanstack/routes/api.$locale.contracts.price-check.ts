// AUTO-GENERATED from src/contracts/price-check/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/contracts/price-check")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contracts/price-check/route"),
    ),
  },
});
