import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { Environment } from "next-vibe/env/env-util";

import { resolveSystemMailboxConfig } from "../config";
import { systemMailboxEnv } from "../env";
import { billMailboxEnv } from "./env";

/**
 * True when this server is set up to read supplier bills from its mailbox:
 * production, intake switched on, an intake user and a mailbox login. Turns
 * the scheduled intake task on for new installs without a code change.
 */
export function isBillMailboxConfigured(): boolean {
  return (
    coreEnv.NODE_ENV === Environment.PRODUCTION &&
    billMailboxEnv.THEA_MAIL_BILLS_ENABLED === "true" &&
    Boolean(billMailboxEnv.THEA_MAIL_BILLS_ACTOR) &&
    resolveSystemMailboxConfig(null, systemMailboxEnv) !== null
  );
}
