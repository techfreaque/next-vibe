// AUTO-GENERATED from src/subscription/figures/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/subscription/figures")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/subscription/figures/route"),
    ),
  },
});
