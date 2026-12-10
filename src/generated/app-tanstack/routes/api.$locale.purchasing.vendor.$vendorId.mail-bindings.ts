// AUTO-GENERATED from src/purchasing/vendor/[vendorId]/mail-bindings/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/purchasing/vendor/$vendorId/mail-bindings",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/purchasing/vendor/[vendorId]/mail-bindings/route"),
    ),
  },
});
