// AUTO-GENERATED from src/vibe/agent/cortex/list/overview/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/agent/cortex/list/overview",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/cortex/list/overview/route"),
    ),
  },
});
