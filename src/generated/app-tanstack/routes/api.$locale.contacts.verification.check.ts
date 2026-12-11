// AUTO-GENERATED from src/contacts/verification/check/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/contacts/verification/check",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contacts/verification/check/route"),
    ),
  },
});
