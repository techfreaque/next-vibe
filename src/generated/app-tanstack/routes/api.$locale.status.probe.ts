// AUTO-GENERATED from src/status/probe/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/status/probe")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/status/probe/route"),
    ),
  },
});
