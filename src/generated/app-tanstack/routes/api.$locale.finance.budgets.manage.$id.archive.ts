// AUTO-GENERATED from src/finance/budgets/manage/[id]/archive/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/finance/budgets/manage/$id/archive",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/finance/budgets/manage/[id]/archive/route"),
    ),
  },
});
