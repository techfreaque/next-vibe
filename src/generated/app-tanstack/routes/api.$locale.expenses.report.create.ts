// AUTO-GENERATED from src/expenses/report/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/expenses/report/create")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/expenses/report/create/route"),
    ),
  },
});
