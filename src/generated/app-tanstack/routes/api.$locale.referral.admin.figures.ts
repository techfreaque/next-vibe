// AUTO-GENERATED from src/referral/admin/figures/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/referral/admin/figures")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/referral/admin/figures/route"),
    ),
  },
});
