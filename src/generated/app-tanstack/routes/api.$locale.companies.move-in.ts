// AUTO-GENERATED from src/companies/move-in/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/companies/move-in")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/companies/move-in/route"),
    ),
  },
});
