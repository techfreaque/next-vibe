// AUTO-GENERATED from src/newsletter/recipients/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/newsletter/recipients")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/newsletter/recipients/route"),
    ),
  },
});
