// AUTO-GENERATED from src/tax/filings/[filingId]/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/tax/filings/$filingId")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/tax/filings/[filingId]/route"),
    ),
  },
});
