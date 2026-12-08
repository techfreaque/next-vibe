// AUTO-GENERATED from src/payment/vendor-credit/[creditNoteId]/void/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/vendor-credit/$creditNoteId/void",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/vendor-credit/[creditNoteId]/void/route"),
    ),
  },
});
