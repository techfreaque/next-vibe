// AUTO-GENERATED from src/vibe/agent/skills/favorites/create-batch/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/agent/skills/favorites/create-batch",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/skills/favorites/create-batch/route"),
    ),
  },
});
