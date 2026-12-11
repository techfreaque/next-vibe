// AUTO-GENERATED from src/contact/tickets/auto-resolve/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contact/tickets/auto-resolve",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contact/tickets/auto-resolve/route"),
    ),
  },
});
