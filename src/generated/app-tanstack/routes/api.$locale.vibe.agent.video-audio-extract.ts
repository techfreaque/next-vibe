// AUTO-GENERATED from src/vibe/agent/media/video-audio-extract/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/agent/video-audio-extract",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/agent/media/video-audio-extract/route"),
    ),
  },
});
