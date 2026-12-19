// AUTO-GENERATED from src/vibe/core/route/idempotency/cleanup/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/core/route/idempotency/cleanup",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/core/route/idempotency/cleanup/route"),
    ),
  },
});
