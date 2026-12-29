// AUTO-GENERATED from src/users/figures/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/users/figures")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/users/figures/route"),
    ),
  },
});
