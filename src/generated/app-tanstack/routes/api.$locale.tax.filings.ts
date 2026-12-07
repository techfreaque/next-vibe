// AUTO-GENERATED from src/tax/filings/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/tax/filings")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/tax/filings/route"),
    ),
  },
});
