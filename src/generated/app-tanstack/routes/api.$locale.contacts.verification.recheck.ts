// AUTO-GENERATED from src/contacts/verification/recheck/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contacts/verification/recheck",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contacts/verification/recheck/route"),
    ),
  },
});
