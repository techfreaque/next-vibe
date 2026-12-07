// AUTO-GENERATED from src/contacts/partner/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/contacts/partner/create")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/contacts/partner/create/route"),
    ),
  },
});
