// AUTO-GENERATED from src/companies/custom-fields/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/companies/custom-fields/create",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/companies/custom-fields/create/route"),
    ),
  },
});
