// AUTO-GENERATED from src/assets/tax-plan/configure/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/assets/tax-plan/configure")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/assets/tax-plan/configure/route"),
    ),
  },
});
