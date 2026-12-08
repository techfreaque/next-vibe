// AUTO-GENERATED from src/projects/project/[projectId]/update/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/projects/project/$projectId/update",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/projects/project/[projectId]/update/route"),
    ),
  },
});
