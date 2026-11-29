// AUTO-GENERATED from src/payment/expire-pending/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/payment/expire-pending")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/expire-pending/route"),
    ),
  },
});
