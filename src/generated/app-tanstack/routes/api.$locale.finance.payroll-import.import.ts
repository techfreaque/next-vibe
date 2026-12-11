// AUTO-GENERATED from src/finance/payroll-import/import/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/finance/payroll-import/import",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/finance/payroll-import/import/route"),
    ),
  },
});
