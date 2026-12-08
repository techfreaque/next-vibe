// AUTO-GENERATED from src/projects/task/[taskId]/move/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/projects/task/$taskId/move")(
  {
    server: {
      handlers: wrapNextApiRoute(
        () => import("@/projects/task/[taskId]/move/route"),
      ),
    },
  },
);
