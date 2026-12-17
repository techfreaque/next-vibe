// AUTO-GENERATED from src/messenger/system-mailbox/reply-draft/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute(
  "/api/$locale/messenger/system-mailbox/reply-draft",
)({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/messenger/system-mailbox/reply-draft/route"),
    ),
  },
});
