// AUTO-GENERATED from src/credits/anti-farming/signup-waves/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/credits/anti-farming/signup-waves",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/credits/anti-farming/signup-waves/route"),
    ),
  },
});
