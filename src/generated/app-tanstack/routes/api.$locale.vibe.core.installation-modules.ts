// AUTO-GENERATED from src/vibe/core/installation-modules/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/core/installation-modules",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/core/installation-modules/route"),
    ),
  },
});
