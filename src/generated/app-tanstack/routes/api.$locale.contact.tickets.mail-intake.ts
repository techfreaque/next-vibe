// AUTO-GENERATED from src/contact/tickets/mail-intake/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contact/tickets/mail-intake",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contact/tickets/mail-intake/route"),
    ),
  },
});
