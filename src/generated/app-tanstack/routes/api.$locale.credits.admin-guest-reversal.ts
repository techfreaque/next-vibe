// AUTO-GENERATED from src/credits/admin-guest-reversal/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/credits/admin-guest-reversal",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/credits/admin-guest-reversal/route"),
    ),
  },
});
