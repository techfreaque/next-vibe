// AUTO-GENERATED from src/assets/register/counts/[countId]/approve/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/assets/register/counts/$countId/approve",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/assets/register/counts/[countId]/approve/route"),
    ),
  },
});
