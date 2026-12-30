// AUTO-GENERATED from src/diary.xml/route.ts. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";

import { wrapNextApiRoute } from "../nextjs-compat-wrapper";

export const Route = createFileRoute("/diary.xml")({
  server: {
    handlers: wrapNextApiRoute(
      () => import("@/diary.xml/route"),
    ),
  },
});
