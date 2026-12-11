// AUTO-GENERATED from src/tax/advanced/advances/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/tax/advanced/advances")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/tax/advanced/advances/route"),
    ),
  },
});
