// AUTO-GENERATED from src/crm/report/pipeline/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/crm/report/pipeline")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/crm/report/pipeline/route"),
    ),
  },
});
