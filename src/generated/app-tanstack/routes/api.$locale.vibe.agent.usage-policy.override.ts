// AUTO-GENERATED from src/vibe/agent/usage-policy/override/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/agent/usage-policy/override",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/usage-policy/override/route"),
    ),
  },
});
