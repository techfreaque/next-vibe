// AUTO-GENERATED from src/tax/income-return/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/tax/income-return")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/tax/income-return/route"),
    ),
  },
});
