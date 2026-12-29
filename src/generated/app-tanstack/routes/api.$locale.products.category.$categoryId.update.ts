// AUTO-GENERATED from src/products/category/[categoryId]/update/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/products/category/$categoryId/update",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/products/category/[categoryId]/update/route"),
    ),
  },
});
