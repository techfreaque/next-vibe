// AUTO-GENERATED from src/hr/employee/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/hr/employee/list")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/hr/employee/list/route"),
    ),
  },
});
