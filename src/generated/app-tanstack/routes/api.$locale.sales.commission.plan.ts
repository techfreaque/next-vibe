// AUTO-GENERATED from src/sales/commission/plan/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/sales/commission/plan")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sales/commission/plan/route"),
    ),
  },
});
