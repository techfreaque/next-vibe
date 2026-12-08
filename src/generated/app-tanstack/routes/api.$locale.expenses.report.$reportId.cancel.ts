// AUTO-GENERATED from src/expenses/report/[reportId]/cancel/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/expenses/report/$reportId/cancel",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/expenses/report/[reportId]/cancel/route"),
    ),
  },
});
