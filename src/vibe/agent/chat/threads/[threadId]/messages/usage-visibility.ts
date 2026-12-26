/**
 * Who may see how a turn was paid for, and when the channel label is worth a
 * word. One definition for every read path (list, path, export, live WS
 * events) and every surface that renders a reply (web, native, CLI, MCP).
 *
 * A turn's billing receipt is `metadata.usageChannel` (the surface that ran
 * it: web, API key, CLI/MCP, remote instance, cron, sub-run) plus
 * `metadata.usageMeter` (an owner's metered run: source, cash cost, list
 * value). Both describe the payer's account, so they reach only the thread
 * owner reading their own non-shared thread. Public and shared threads, other
 * readers and guests get the reply without them.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { WidgetData } from "next-vibe/core/utils/json";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  isAgentPlatform,
  isCliPlatform,
  type Platform,
} from "next-vibe/platforms/platforms";

import {
  CreditUsageChannel,
  type CreditUsageChannelValue,
} from "@/credits/usage-channel";

import type { ChatMessage } from "../../../db";
import { messagesUseResourceChannel } from "./constants";
import { redactCreditRefusal } from "./credit-refusal";

/** The thread fields the visibility rule reads. */
export interface UsageThreadView {
  rootFolderId: DefaultFolderId;
  userId: string | null;
}

/**
 * True only for the signed-in owner of a thread that other people cannot
 * read. Public and shared roots publish to everyone who opens them, so the
 * receipt stays out even for the owner (what they see is what readers see).
 */
export function canSeeTurnBilling(
  thread: UsageThreadView,
  user: JwtPayloadType,
): boolean {
  return (
    !user.isPublic &&
    thread.rootFolderId !== DefaultFolderId.INCOGNITO &&
    !messagesUseResourceChannel(thread.rootFolderId) &&
    thread.userId !== null &&
    thread.userId === user.id
  );
}

/** Drop the billing receipt from one stored message. */
export function redactTurnBilling(
  message: ChatMessage,
  visible: boolean,
): ChatMessage {
  const metadata = message.metadata;
  if (
    visible ||
    !metadata ||
    (metadata.usageMeter === undefined && metadata.usageChannel === undefined)
  ) {
    return message;
  }
  return {
    ...message,
    metadata: { ...metadata, usageMeter: undefined, usageChannel: undefined },
  };
}

/** Project stored metadata for the current viewer of a message. */
export function redactMessageForViewer(
  message: ChatMessage,
  thread: UsageThreadView,
  user: JwtPayloadType,
): ChatMessage {
  const visible = redactTurnBilling(
    redactCreditRefusal(message, thread.rootFolderId, user),
    canSeeTurnBilling(thread, user),
  );
  const { metadata } = visible;
  if (
    !metadata ||
    (metadata.voterIds === undefined && metadata.voteDetails === undefined)
  ) {
    return visible;
  }

  const ownVote =
    user.isPublic || !Array.isArray(metadata.voteDetails)
      ? undefined
      : metadata.voteDetails.find((vote) => vote?.userId === user.id);
  return {
    ...visible,
    metadata: {
      ...metadata,
      voterIds: undefined,
      voteDetails: ownVote
        ? [
            {
              userId: ownVote.userId,
              vote: ownVote.vote,
              timestamp: ownVote.timestamp,
            },
          ]
        : undefined,
    },
  };
}

function isWidgetRecord(
  value: WidgetData,
): value is { [key: string]: WidgetData } {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

/** Stored metadata that must not reach every reader of a shared channel. */
const SHARED_WIRE_PRIVATE_KEYS = [
  "usageMeter",
  "usageChannel",
  "voterIds",
  "voteDetails",
] as const;

function stripWireMessage(entry: WidgetData): WidgetData {
  if (!isWidgetRecord(entry) || !isWidgetRecord(entry.metadata)) {
    return entry;
  }
  const { metadata } = entry;
  if (SHARED_WIRE_PRIVATE_KEYS.every((key) => metadata[key] === undefined)) {
    return entry;
  }
  return {
    ...entry,
    metadata: {
      ...metadata,
      usageMeter: undefined,
      usageChannel: undefined,
      voterIds: undefined,
      voteDetails: undefined,
    },
  };
}

/**
 * Live events on a public or shared thread's channel reach every reader, so
 * the receipt and voter identities are stripped from `messages[].metadata`
 * before local delivery.
 */
export function stripPrivateMetadataFromWire(data: WidgetData): WidgetData {
  if (!isWidgetRecord(data) || !Array.isArray(data.messages)) {
    return data;
  }
  return { ...data, messages: data.messages.map(stripWireMessage) };
}

/**
 * Client side of the owner metering rule. The server already withholds the
 * meter from everyone else; this keeps a public/shared view clean even when
 * a cached copy from the private view is still around.
 */
export function showsOwnerMetering(
  rootFolderId: DefaultFolderId,
  user: JwtPayloadType,
): boolean {
  return (
    !user.isPublic &&
    user.roles.includes(UserPermissionRole.ADMIN) &&
    rootFolderId !== DefaultFolderId.INCOGNITO &&
    !messagesUseResourceChannel(rootFolderId)
  );
}

/** Where a reply is being read: a chat window or a terminal/agent client. */
export type UsageViewSurface = "chat" | "cli";

export function usageViewSurface(
  platform: Platform | undefined,
): UsageViewSurface {
  return platform !== undefined &&
    (isCliPlatform(platform) || isAgentPlatform(platform))
    ? "cli"
    : "chat";
}

const CHAT_CHANNELS: ReadonlyArray<typeof CreditUsageChannelValue> = [
  CreditUsageChannel.WEB,
  CreditUsageChannel.INCOGNITO,
  CreditUsageChannel.NATIVE,
];

/**
 * The channel label, only when it tells the reader something: a turn sent
 * from a chat window is obvious in a chat window, a CLI/MCP turn is obvious
 * in the CLI, and "unknown" never informs. API key, remote instance, cron
 * and sub-run turns always say where they came from.
 */
export function informativeUsageChannel(
  channel: typeof CreditUsageChannelValue | null | undefined,
  surface: UsageViewSurface,
): typeof CreditUsageChannelValue | null {
  if (!channel || channel === CreditUsageChannel.UNKNOWN) {
    return null;
  }
  if (surface === "chat" && CHAT_CHANNELS.includes(channel)) {
    return null;
  }
  if (surface === "cli" && channel === CreditUsageChannel.CLI_MCP) {
    return null;
  }
  return channel;
}
