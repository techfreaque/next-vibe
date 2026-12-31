// AUTO-GENERATED from src/vibe/agent/ai-providers/own-servers/test/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/agent/ai-providers/own-servers/test",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/ai-providers/own-servers/test/route"),
    ),
  },
});
