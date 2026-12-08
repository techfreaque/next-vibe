// AUTO-GENERATED from src/projects/project/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/projects/project/create")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/projects/project/create/route"),
    ),
  },
});
