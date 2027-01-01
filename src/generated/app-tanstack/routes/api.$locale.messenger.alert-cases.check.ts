// AUTO-GENERATED from src/messenger/alert-cases/check/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/messenger/alert-cases/check",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/messenger/alert-cases/check/route"),
    ),
  },
});
