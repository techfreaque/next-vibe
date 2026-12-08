// AUTO-GENERATED from src/projects/project/[projectId]/archive/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/projects/project/$projectId/archive",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/projects/project/[projectId]/archive/route"),
    ),
  },
});
