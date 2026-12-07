// AUTO-GENERATED from src/contacts/partner/[partnerId]/get/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contacts/partner/$partnerId/get",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contacts/partner/[partnerId]/get/route"),
    ),
  },
});
