// AUTO-GENERATED from src/vibe/tooling/ops/errors/partition/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/tooling/ops/errors/partition",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/tooling/ops/errors/partition/route"),
    ),
  },
});
