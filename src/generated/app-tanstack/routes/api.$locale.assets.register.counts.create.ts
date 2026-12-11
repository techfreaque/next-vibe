// AUTO-GENERATED from src/assets/register/counts/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/assets/register/counts/create",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/assets/register/counts/create/route"),
    ),
  },
});
