// AUTO-GENERATED from src/tax/figures/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/tax/figures")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/tax/figures/route"),
    ),
  },
});
