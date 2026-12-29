// AUTO-GENERATED from src/finance/budgets/manage/[id]/use/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/finance/budgets/manage/$id/use",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/finance/budgets/manage/[id]/use/route"),
    ),
  },
});
