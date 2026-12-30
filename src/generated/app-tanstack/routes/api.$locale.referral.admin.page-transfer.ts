// AUTO-GENERATED from src/referral/admin/page-transfer/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/referral/admin/page-transfer",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/referral/admin/page-transfer/route"),
    ),
  },
});
