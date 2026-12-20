// AUTO-GENERATED from src/vibe/tooling/ops/deploy/status/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/tooling/ops/deploy/status",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/tooling/ops/deploy/status/route"),
    ),
  },
});
