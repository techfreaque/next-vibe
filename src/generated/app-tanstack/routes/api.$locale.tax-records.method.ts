// AUTO-GENERATED from src/tax-records/method/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/tax-records/method")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/tax-records/method/route"),
    ),
  },
});
