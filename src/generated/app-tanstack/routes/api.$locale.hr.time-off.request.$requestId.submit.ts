// AUTO-GENERATED from src/hr/time-off/request/[requestId]/submit/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/hr/time-off/request/$requestId/submit",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/hr/time-off/request/[requestId]/submit/route"),
    ),
  },
});
