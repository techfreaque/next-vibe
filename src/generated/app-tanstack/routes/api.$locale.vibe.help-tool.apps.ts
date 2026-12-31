// AUTO-GENERATED from src/vibe/help-tool/apps/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/vibe/help-tool/apps")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/help-tool/apps/route"),
    ),
  },
});
