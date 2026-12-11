// AUTO-GENERATED from src/tax/advanced/capital-goods/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/tax/advanced/capital-goods")(
  {
    server: {
      handlers: wrapNextApiRoute(
        () => import("@/tax/advanced/capital-goods/route"),
      ),
    },
  },
);
