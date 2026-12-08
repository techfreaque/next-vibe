// AUTO-GENERATED from src/documents/attachment/[attachmentId]/download/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/documents/attachment/$attachmentId/download",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/documents/attachment/[attachmentId]/download/route"),
    ),
  },
});
