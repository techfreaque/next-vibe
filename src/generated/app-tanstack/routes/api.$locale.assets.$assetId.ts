// AUTO-GENERATED from src/assets/[assetId]/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/api/$locale/assets/$assetId")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/assets/[assetId]/route"),
    ),
  },
});
