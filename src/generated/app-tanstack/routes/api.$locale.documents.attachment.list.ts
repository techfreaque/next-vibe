// AUTO-GENERATED from src/documents/attachment/list/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/documents/attachment/list")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/documents/attachment/list/route"),
    ),
  },
});
