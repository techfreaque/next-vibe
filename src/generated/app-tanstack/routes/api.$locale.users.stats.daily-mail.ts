// AUTO-GENERATED from src/users/stats/daily-mail/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/users/stats/daily-mail")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/users/stats/daily-mail/route"),
    ),
  },
});
