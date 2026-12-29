// AUTO-GENERATED from src/vibe/agent/tools/desktop/take-screenshot/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/desktop/take-screenshot")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/tools/desktop/take-screenshot/route"),
    ),
  },
});
