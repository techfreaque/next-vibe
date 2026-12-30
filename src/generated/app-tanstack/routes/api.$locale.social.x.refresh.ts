// AUTO-GENERATED from src/social/x/refresh/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/social/x/refresh")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/social/x/refresh/route"),
    ),
  },
});
