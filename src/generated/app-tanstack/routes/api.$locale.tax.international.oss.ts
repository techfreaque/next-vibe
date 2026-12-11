// AUTO-GENERATED from src/tax/international/oss/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/tax/international/oss")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/tax/international/oss/route"),
    ),
  },
});
