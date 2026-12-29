// AUTO-GENERATED from src/messenger/messages/figures/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/messenger/messages/figures")(
  {
    server: {
      handlers: wrapNextApiRoute(
        () => import("@/messenger/messages/figures/route"),
      ),
    },
  },
);
