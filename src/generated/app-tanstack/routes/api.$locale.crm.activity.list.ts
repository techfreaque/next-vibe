// AUTO-GENERATED from src/crm/activity/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/crm/activity/list")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/crm/activity/list/route"),
    ),
  },
});
