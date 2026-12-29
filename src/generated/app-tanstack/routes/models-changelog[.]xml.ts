// AUTO-GENERATED from src/models-changelog.xml/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/models-changelog.xml")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/models-changelog.xml/route"),
    ),
  },
});
