// AUTO-GENERATED from src/assets/register/low-value/policy/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/assets/register/low-value/policy",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/assets/register/low-value/policy/route"),
    ),
  },
});
