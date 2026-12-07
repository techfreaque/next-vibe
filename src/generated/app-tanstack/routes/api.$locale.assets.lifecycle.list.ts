// AUTO-GENERATED from src/assets/lifecycle/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/assets/lifecycle/list")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/assets/lifecycle/list/route"),
    ),
  },
});
