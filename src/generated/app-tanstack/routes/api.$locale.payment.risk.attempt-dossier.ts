// AUTO-GENERATED from src/payment/risk/attempt-dossier/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/risk/attempt-dossier",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/risk/attempt-dossier/route"),
    ),
  },
});
