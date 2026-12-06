// AUTO-GENERATED from src/chart-of-accounts/journal/templates/[templateId]/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/chart-of-accounts/journal/templates/$templateId",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/chart-of-accounts/journal/templates/[templateId]/route"),
    ),
  },
});
