// AUTO-GENERATED from src/payment/offsetting/[offsetId]/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/payment/offsetting/$offsetId",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/payment/offsetting/[offsetId]/route"),
    ),
  },
});
