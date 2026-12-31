// AUTO-GENERATED from src/refused.png/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/refused.png")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/refused.png/route"),
    ),
  },
});
