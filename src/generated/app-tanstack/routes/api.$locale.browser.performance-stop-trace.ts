// AUTO-GENERATED from src/vibe/agent/tools/browser/performance-stop-trace/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/browser/performance-stop-trace",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/tools/browser/performance-stop-trace/route"),
    ),
  },
});
