// AUTO-GENERATED from src/contact/tickets/[ticketId]/reply/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contact/tickets/$ticketId/reply",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contact/tickets/[ticketId]/reply/route"),
    ),
  },
});
