// AUTO-GENERATED from src/messenger/inbox/link-customer/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/messenger/inbox/link-customer",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/messenger/inbox/link-customer/route"),
    ),
  },
});
