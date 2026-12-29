// AUTO-GENERATED from src/vibe/agent/tools/fetch-url-content/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/agent/fetch-url-content",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/tools/fetch-url-content/route"),
    ),
  },
});
