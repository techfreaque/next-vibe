// AUTO-GENERATED from src/notifications/[notificationId]/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/notifications/$notificationId",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/notifications/[notificationId]/route"),
    ),
  },
});
