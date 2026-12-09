// AUTO-GENERATED from src/vibe/agent/cortex/save-media/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/agent/cortex/save-media",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/cortex/save-media/route"),
    ),
  },
});
