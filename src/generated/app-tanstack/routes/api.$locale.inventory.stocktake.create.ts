// AUTO-GENERATED from src/inventory/stocktake/create/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/inventory/stocktake/create")(
  {
    server: {
      handlers: wrapNextApiRoute(
        () => import("@/inventory/stocktake/create/route"),
      ),
    },
  },
);
