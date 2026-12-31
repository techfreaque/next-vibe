// AUTO-GENERATED from src/vibe/execute-tool/approval-rules/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/vibe/execute-tool/approval-rules",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/vibe/execute-tool/approval-rules/route"),
    ),
  },
});
