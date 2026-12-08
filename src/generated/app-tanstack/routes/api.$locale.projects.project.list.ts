// AUTO-GENERATED from src/projects/project/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/projects/project/list")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/projects/project/list/route"),
    ),
  },
});
