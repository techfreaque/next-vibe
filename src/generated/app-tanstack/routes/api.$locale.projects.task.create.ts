// AUTO-GENERATED from src/projects/task/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/projects/task/create")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/projects/task/create/route"),
    ),
  },
});
