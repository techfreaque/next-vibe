// AUTO-GENERATED from src/llms-full.txt/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/llms-full.txt")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/llms-full.txt/route"),
    ),
  },
});
