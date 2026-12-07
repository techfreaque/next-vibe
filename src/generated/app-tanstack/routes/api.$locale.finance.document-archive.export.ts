// AUTO-GENERATED from src/finance/document-archive/export/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/finance/document-archive/export",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/finance/document-archive/export/route"),
    ),
  },
});
