import { coreClientEnv } from "../env-client";

export function usesHostedModulePolicy(): boolean {
  const hostname = new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).hostname;
  return hostname === "unbottled.ai" || hostname.endsWith(".unbottled.ai");
}
