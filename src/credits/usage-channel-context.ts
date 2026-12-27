import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import {
  CREDIT_USAGE_NATIVE_HEADER,
  Platform,
} from "next-vibe/platforms/platforms";

import {
  type CreditUsageAttribution,
  CreditUsageChannel,
} from "./usage-channel";

export interface LedgerUsageContext {
  attribution?: CreditUsageAttribution;
  incognitoThreadId?: string;
}

declare global {
  var __vibeLedgerUsageContext:
    | AsyncLocalStorage<LedgerUsageContext>
    | undefined;
}

function storage(): AsyncLocalStorage<LedgerUsageContext> {
  globalThis.__vibeLedgerUsageContext ??= new AsyncLocalStorage();
  return globalThis.__vibeLedgerUsageContext;
}

export function currentCreditUsageChannel():
  | CreditUsageAttribution
  | undefined {
  return storage().getStore()?.attribution;
}

export function currentIncognitoThreadId(): string | undefined {
  return storage().getStore()?.incognitoThreadId;
}

/** The whole context of the current charge, to restore it for a later debit. */
export function currentLedgerUsage(): LedgerUsageContext {
  return storage().getStore() ?? {};
}

export function runWithLedgerUsage<T>(
  context: LedgerUsageContext,
  run: () => T,
): T {
  return storage().run(context, run);
}

export function runWithCreditUsageChannel<T>(
  attribution: CreditUsageAttribution | undefined,
  run: () => T,
): T {
  return attribution
    ? storage().run(
        { attribution, incognitoThreadId: currentIncognitoThreadId() },
        run,
      )
    : run();
}

/** Chat placement determines incognito; the authenticated actor determines the payer. */
export function runWithChatCreditUsage<T>(
  rootFolderId: DefaultFolderId,
  threadId: string,
  leadId: string | undefined,
  attribution: CreditUsageAttribution | undefined,
  run: () => T,
): T {
  const incognito = rootFolderId === DefaultFolderId.INCOGNITO;
  // API and connected-instance channels also drive billing policy. Keep their
  // provenance while recording the incognito thread in the same usage context.
  const keepChannel =
    attribution?.channel === CreditUsageChannel.API ||
    attribution?.channel === CreditUsageChannel.REMOTE ||
    attribution?.channel === CreditUsageChannel.TASK ||
    attribution?.channel === CreditUsageChannel.AI_TOOL;
  return storage().run(
    {
      attribution:
        incognito && !keepChannel
          ? { channel: CreditUsageChannel.INCOGNITO, actorLeadId: leadId }
          : attribution?.channel === CreditUsageChannel.INCOGNITO
            ? undefined
            : attribution,
      incognitoThreadId: incognito ? threadId : undefined,
    },
    run,
  );
}

export function runWithApiKeyUsageChannel<T>(
  apiKeyId: string | null | undefined,
  run: () => T,
): T {
  return runWithCreditUsageChannel(
    apiKeyId ? { channel: CreditUsageChannel.API, apiKeyId } : undefined,
    run,
  );
}

export function remoteCreditUsageChannel(
  context: ToolExecutionContext,
): CreditUsageAttribution | undefined {
  if (context.remoteConnectionId && context.remoteOriginInstanceId) {
    return {
      channel: CreditUsageChannel.REMOTE,
      remoteConnectionId: context.remoteConnectionId,
      remoteInstanceLabel: context.remoteOriginInstanceId,
    };
  }
  return undefined;
}

export function endpointCreditUsageChannel({
  platform,
  tool,
  headers,
  context,
  taskId,
  isPublic,
  leadId,
}: {
  platform: Platform;
  tool: string;
  headers: Headers | undefined;
  context: ToolExecutionContext;
  taskId: string | undefined;
  isPublic: boolean;
  leadId: string | undefined;
}): CreditUsageAttribution | undefined {
  const parent = currentCreditUsageChannel();
  if (
    parent?.channel === CreditUsageChannel.REMOTE ||
    parent?.channel === CreditUsageChannel.API
  ) {
    return parent;
  }
  const remote = remoteCreditUsageChannel(context);
  if (remote) {
    return remote;
  }
  if (
    platform === Platform.AI &&
    context.threadId &&
    context.callerToolCallId
  ) {
    return {
      channel: CreditUsageChannel.AI_TOOL,
      parentThreadId: context.threadId,
      parentRunId: context.streamRunId,
      toolCallId: context.callerToolCallId,
    };
  }
  if (taskId) {
    return { channel: CreditUsageChannel.TASK, taskId };
  }
  if (
    platform === Platform.CLI ||
    platform === Platform.CLI_PACKAGE ||
    platform === Platform.MCP
  ) {
    return { channel: CreditUsageChannel.CLI_MCP, platform, tool };
  }
  if (parent) {
    return parent;
  }
  if (
    platform === Platform.ELECTRON ||
    headers?.get(CREDIT_USAGE_NATIVE_HEADER) === "react-native"
  ) {
    return { channel: CreditUsageChannel.NATIVE };
  }
  if (
    platform === Platform.NEXT_API ||
    platform === Platform.NEXT_PAGE ||
    platform === Platform.FRAME ||
    platform === Platform.TRPC
  ) {
    return isPublic
      ? { channel: CreditUsageChannel.GUEST, actorLeadId: leadId }
      : { channel: CreditUsageChannel.WEB };
  }
  return undefined;
}
