// AUTO-GENERATED from src/assets/lifecycle/post/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/assets/lifecycle/post")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/assets/lifecycle/post/route"),
    ),
  },
});
