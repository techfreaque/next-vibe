// AUTO-GENERATED from src/vibe/agent/media/media-studio/recover-job/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/agent/media-studio/recover-job",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/media/media-studio/recover-job/route"),
    ),
  },
});
