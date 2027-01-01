// AUTO-GENERATED from src/finance/tax-audit/export/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/finance/tax-audit/export")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/finance/tax-audit/export/route"),
    ),
  },
});
