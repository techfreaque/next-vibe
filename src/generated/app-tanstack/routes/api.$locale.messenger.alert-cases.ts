// AUTO-GENERATED from src/messenger/alert-cases/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/messenger/alert-cases")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/messenger/alert-cases/route"),
    ),
  },
});
