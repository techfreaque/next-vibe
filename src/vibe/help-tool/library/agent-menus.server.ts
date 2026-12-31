import "server-only";

import { usesSubscriptions } from "../../agent/usage-policy/repository";

/** Entries of the AI menu that say nothing on this installation. */
export async function readHiddenAgentMenuRoutes(): Promise<string[]> {
  return (await usesSubscriptions())
    ? []
    : ["usage-policy", "agent-source-usage"];
}
