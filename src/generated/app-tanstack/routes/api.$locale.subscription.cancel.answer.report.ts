// AUTO-GENERATED from src/subscription/cancel/answer/report/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/subscription/cancel/answer/report",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/subscription/cancel/answer/report/route"),
    ),
  },
});
