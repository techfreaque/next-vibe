// AUTO-GENERATED from src/newsletter/send/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/newsletter/send")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/newsletter/send/route"),
    ),
  },
});
