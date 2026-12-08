// AUTO-GENERATED from src/crm/opportunity/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/crm/opportunity/create")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/crm/opportunity/create/route"),
    ),
  },
});
