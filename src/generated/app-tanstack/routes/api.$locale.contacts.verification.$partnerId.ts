// AUTO-GENERATED from src/contacts/verification/[partnerId]/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contacts/verification/$partnerId",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contacts/verification/[partnerId]/route"),
    ),
  },
});
