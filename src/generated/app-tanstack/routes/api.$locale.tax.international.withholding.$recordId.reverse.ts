// AUTO-GENERATED from src/tax/international/withholding/[recordId]/reverse/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/tax/international/withholding/$recordId/reverse",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/tax/international/withholding/[recordId]/reverse/route"),
    ),
  },
});
