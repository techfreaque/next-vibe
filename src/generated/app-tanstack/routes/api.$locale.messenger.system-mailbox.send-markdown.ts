// AUTO-GENERATED from src/messenger/system-mailbox/send-markdown/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/messenger/system-mailbox/send-markdown",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/messenger/system-mailbox/send-markdown/route"),
    ),
  },
});
