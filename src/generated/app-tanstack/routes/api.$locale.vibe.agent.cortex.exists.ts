// AUTO-GENERATED from src/vibe/agent/cortex/exists/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/vibe/agent/cortex/exists")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/cortex/exists/route"),
    ),
  },
});
