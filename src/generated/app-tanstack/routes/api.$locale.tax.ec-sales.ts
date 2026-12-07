// AUTO-GENERATED from src/tax/ec-sales/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/tax/ec-sales")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/tax/ec-sales/route"),
    ),
  },
});
