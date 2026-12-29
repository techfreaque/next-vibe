// AUTO-GENERATED from src/sitemap.xml/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/sitemap.xml/route"),
    ),
  },
});
