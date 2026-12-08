// AUTO-GENERATED from src/hr/department/[departmentId]/archive/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/hr/department/$departmentId/archive",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/hr/department/[departmentId]/archive/route"),
    ),
  },
});
