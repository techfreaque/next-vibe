import "server-only";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { CreditUsageChannel } from "@/credits/usage-channel";
import { currentCreditUsageChannel } from "@/credits/usage-channel-context";

export type UsageExecutionLoad = "local" | "inbound-remote" | "outbound-remote";

/** Only a verified local owner principal uses the owner ledger. */
export function isOwnerMetered(
  user: JwtPayloadType,
  load: UsageExecutionLoad = "local",
): boolean {
  return (
    load !== "inbound-remote" &&
    currentCreditUsageChannel()?.channel !== CreditUsageChannel.REMOTE &&
    !user.isPublic &&
    user.roles.includes(UserPermissionRole.ADMIN)
  );
}

/** The caller holds an API key and has no chat in front of them. */
export function isApiKeyCall(): boolean {
  return currentCreditUsageChannel()?.channel === CreditUsageChannel.API;
}
