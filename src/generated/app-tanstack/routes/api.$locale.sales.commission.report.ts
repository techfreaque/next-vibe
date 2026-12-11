// AUTO-GENERATED from src/sales/commission/report/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/sales/commission/report")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sales/commission/report/route"),
    ),
  },
});
