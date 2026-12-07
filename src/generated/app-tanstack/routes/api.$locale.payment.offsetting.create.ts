// AUTO-GENERATED from src/payment/offsetting/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/payment/offsetting/create")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/offsetting/create/route"),
    ),
  },
});
