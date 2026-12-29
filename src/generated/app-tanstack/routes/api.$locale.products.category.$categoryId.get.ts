// AUTO-GENERATED from src/products/category/[categoryId]/get/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/products/category/$categoryId/get",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/products/category/[categoryId]/get/route"),
    ),
  },
});
