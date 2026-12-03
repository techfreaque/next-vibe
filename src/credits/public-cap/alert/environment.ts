import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { isDevCommand, isPreviewMode } from "next-vibe/env/detect";
import { Environment } from "next-vibe/env/env-util";

export function isTheaQuotaAlertEnabled(): boolean {
  const hostname = new URL(coreEnv.NEXT_PUBLIC_APP_URL).hostname;
  return (
    coreEnv.NODE_ENV === Environment.PRODUCTION &&
    !coreEnv.IS_PREVIEW_MODE &&
    !isPreviewMode &&
    !isDevCommand &&
    (hostname === "unbottled.ai" || hostname === "www.unbottled.ai")
  );
}
