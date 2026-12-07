// AUTO-GENERATED from src/contact/tickets/admin/[ticketId]/reply/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contact/tickets/admin/$ticketId/reply",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contact/tickets/admin/[ticketId]/reply/route"),
    ),
  },
});
