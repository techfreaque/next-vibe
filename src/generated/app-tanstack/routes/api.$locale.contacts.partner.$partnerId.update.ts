// AUTO-GENERATED from src/contacts/partner/[partnerId]/update/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contacts/partner/$partnerId/update",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contacts/partner/[partnerId]/update/route"),
    ),
  },
});
