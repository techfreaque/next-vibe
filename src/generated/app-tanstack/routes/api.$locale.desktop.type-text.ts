// AUTO-GENERATED from src/vibe/agent/tools/desktop/type-text/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/desktop/type-text")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/tools/desktop/type-text/route"),
    ),
  },
});
