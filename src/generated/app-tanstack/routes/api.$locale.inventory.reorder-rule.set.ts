// AUTO-GENERATED from src/inventory/reorder-rule/set/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/inventory/reorder-rule/set")(
  {
    server: {
      handlers: wrapNextApiRoute(
        () => import("@/inventory/reorder-rule/set/route"),
      ),
    },
  },
);
