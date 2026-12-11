// AUTO-GENERATED from src/finance/storage-usage/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/finance/storage-usage")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/finance/storage-usage/route"),
    ),
  },
});
