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
 *
 * What a turn cost in credits (`metadata.creditCost`) belongs to whoever paid
 * for it: the thread owner, or in a public or shared thread the person who
 * asked (the reply carries their author id). Other readers see tokens and
 * speed, never the cost.
 *
 * Which provider served or refused a turn reaches admins only. The stored row
 * keeps it for error reports.
 *
 * What a tool that is closed in public chats was asked and answered belongs to
 * the person whose turn ran it. Other readers of a public or shared thread get
 * its name (tool-calls-for-readers.ts).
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

import type { ChatMessage, ToolCall } from "../../../db";
import { messagesUseResourceChannel } from "./constants";
import { creditRefusalAuthor, redactCreditRefusal } from "./credit-refusal";

/** The thread fields the visibility rule reads. */
export interface UsageThreadView {
  rootFolderId: DefaultFolderId;
  userId: string | null;
  /** Names the guest a thread without an account belongs to. */
  leadId?: string | null;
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

/**
 * Whether the viewer paid for this turn, as far as a reader of the thread can
 * tell. Outside public and shared roots a thread is only open to its owner.
 */
export function showsTurnCost(
  rootFolderId: DefaultFolderId,
  authorId: string | null | undefined,
  user: JwtPayloadType,
): boolean {
  return (
    !messagesUseResourceChannel(rootFolderId) ||
    (!user.isPublic && authorId === user.id)
  );
}

function canReadTurnCost(
  thread: UsageThreadView,
  authorId: string | null,
  user: JwtPayloadType,
): boolean {
  if (messagesUseResourceChannel(thread.rootFolderId)) {
    return showsTurnCost(thread.rootFolderId, authorId, user);
  }
  return (
    thread.userId === null || (!user.isPublic && thread.userId === user.id)
  );
}

/** Drop the credits a turn cost from one stored message. */
function redactTurnCost(message: ChatMessage, visible: boolean): ChatMessage {
  const metadata = message.metadata;
  if (visible || !metadata) {
    return message;
  }
  return {
    ...message,
    metadata: {
      ...metadata,
      creditCost: undefined,
      stepCreditCost: undefined,
      turnMeter: undefined,
      turnCreditLimit: undefined,
      generatedMedia: metadata.generatedMedia
        ? { ...metadata.generatedMedia, creditCost: undefined }
        : undefined,
      pipelineSteps: metadata.pipelineSteps?.map((step) => ({
        ...step,
        creditCost: undefined,
      })),
      variants: metadata.variants?.map((variant) => ({
        ...variant,
        creditCost: undefined,
      })),
    },
  };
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

function isAdminViewer(user: JwtPayloadType): boolean {
  return !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
}

/** Drop the names of the providers that served or refused one stored turn. */
function redactProviderNames(
  message: ChatMessage,
  user: JwtPayloadType,
): ChatMessage {
  const metadata = message.metadata;
  if (
    !metadata ||
    isAdminViewer(user) ||
    (!metadata.streamError?.refusal &&
      !metadata.turnTiming &&
      !metadata.answerRun &&
      !metadata.usageMeter)
  ) {
    return message;
  }
  const { streamError, turnTiming } = metadata;
  return {
    ...message,
    metadata: {
      ...metadata,
      // Billing bookkeeping of the server; both carry the route.
      answerRun: undefined,
      usageMeter: undefined,
      streamError: streamError?.refusal
        ? {
            ...streamError,
            refusal: {
              ...streamError.refusal,
              providerRoute: undefined,
              // The provider's own words name it.
              message: undefined,
            },
          }
        : streamError,
      turnTiming: turnTiming && {
        ...turnTiming,
        steps: turnTiming.steps.map((step) => ({
          ...step,
          attempts: step.attempts.map((attempt) => ({
            ...attempt,
            apiProvider: undefined,
            providerModel: undefined,
            pinnedEndpoint: undefined,
            servingHost: undefined,
          })),
        })),
      },
    },
  };
}

/**
 * Whether the viewer ran this turn. A row without an author is a guest's or
 * came from a connected instance: it counts as the thread owner's.
 */
function ranTurn(
  message: ChatMessage,
  thread: UsageThreadView,
  user: JwtPayloadType,
): boolean {
  return (
    !messagesUseResourceChannel(thread.rootFolderId) ||
    (message.authorId ?? thread.userId ?? thread.leadId) ===
      creditRefusalAuthor(user)
  );
}

/** The settings a person ran a turn with (their spending limit) are theirs. */
function redactTurnRecord(message: ChatMessage, visible: boolean): ChatMessage {
  return visible || !message.metadata?.turnRun
    ? message
    : { ...message, metadata: { ...message.metadata, turnRun: undefined } };
}

/** Leave readers only what they may see of another person's tool call. */
function redactToolCall(
  message: ChatMessage,
  visible: boolean,
  toolCallForReaders: (call: ToolCall) => ToolCall,
): ChatMessage {
  const toolCall = message.metadata?.toolCall;
  if (visible || !toolCall) {
    return message;
  }
  const shown = toolCallForReaders(toolCall);
  return shown === toolCall
    ? message
    : { ...message, metadata: { ...message.metadata, toolCall: shown } };
}

/**
 * Project stored metadata for the current viewer of a message. The rule for
 * tool calls is handed in: it needs the server's list of tools.
 */
export function redactMessageForViewer(
  message: ChatMessage,
  thread: UsageThreadView,
  user: JwtPayloadType,
  toolCallForReaders: (call: ToolCall) => ToolCall,
): ChatMessage {
  const ranIt = ranTurn(message, thread, user);
  const visible = redactProviderNames(
    redactTurnCost(
      redactTurnBilling(
        redactToolCall(
          redactTurnRecord(
            redactCreditRefusal(message, thread.rootFolderId, user),
            ranIt,
          ),
          ranIt,
          toolCallForReaders,
        ),
        canSeeTurnBilling(thread, user),
      ),
      canReadTurnCost(thread, message.authorId, user),
    ),
    user,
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

const PRIVATE_TURN_COST_KEYS = [
  "creditCost",
  "stepCreditCost",
  "turnMeter",
  "turnCreditLimit",
] as const;

const NESTED_COST_KEYS = [
  "generatedMedia",
  "pipelineSteps",
  "variants",
] as const;

function withoutNestedCost(value: WidgetData): WidgetData {
  if (Array.isArray(value)) {
    const next = value.map(withoutNestedCost);
    return next.some((entry, index) => entry !== value[index]) ? next : value;
  }
  if (!isWidgetRecord(value) || value.creditCost === undefined) {
    return value;
  }
  const rest = { ...value };
  delete rest.creditCost;
  return rest;
}

function withoutKeys(value: WidgetData, keys: readonly string[]): WidgetData {
  if (!isWidgetRecord(value)) {
    return value;
  }
  const rest = { ...value };
  for (const key of keys) {
    delete rest[key];
  }
  return rest;
}

function mapList(
  value: WidgetData,
  map: (entry: WidgetData) => WidgetData,
): WidgetData {
  return Array.isArray(value) ? value.map(map) : value;
}

/** The wire shape of what redactProviderNames drops from a stored message. */
function withoutWireProviderNames(entry: WidgetData): WidgetData {
  if (!isWidgetRecord(entry) || !isWidgetRecord(entry.metadata)) {
    return entry;
  }
  const metadata = { ...entry.metadata };
  delete metadata.answerRun;
  delete metadata.usageMeter;
  const { streamError, turnTiming } = metadata;
  if (isWidgetRecord(streamError) && streamError.refusal !== undefined) {
    metadata.streamError = {
      ...streamError,
      refusal: withoutKeys(streamError.refusal, ["providerRoute", "message"]),
    };
  }
  if (isWidgetRecord(turnTiming)) {
    metadata.turnTiming = {
      ...turnTiming,
      steps: mapList(turnTiming.steps, (step) =>
        isWidgetRecord(step)
          ? {
              ...step,
              attempts: mapList(step.attempts, (attempt) =>
                withoutKeys(attempt, [
                  "apiProvider",
                  "providerModel",
                  "pinnedEndpoint",
                  "servingHost",
                ]),
              ),
            }
          : step,
      ),
    };
  }
  return { ...entry, metadata };
}

/** Remove provider names before delivery to a viewer who is no admin. */
export function stripProviderNamesFromWire(data: WidgetData): WidgetData {
  if (!isWidgetRecord(data) || !Array.isArray(data.messages)) {
    return data;
  }
  return { ...data, messages: data.messages.map(withoutWireProviderNames) };
}

/** Returns the tool call it was given when readers may see all of it. */
type WireToolCallRule = (toolCall: WidgetData) => WidgetData;

function stripWireMessage(
  entry: WidgetData,
  toolCallForReaders: WireToolCallRule,
): WidgetData {
  if (!isWidgetRecord(entry) || !isWidgetRecord(entry.metadata)) {
    return entry;
  }
  const metadata = { ...entry.metadata };
  for (const key of [...SHARED_WIRE_PRIVATE_KEYS, ...PRIVATE_TURN_COST_KEYS]) {
    delete metadata[key];
  }
  for (const key of NESTED_COST_KEYS) {
    const original = metadata[key];
    const redacted = withoutNestedCost(original);
    if (redacted !== original) {
      metadata[key] = redacted;
    }
  }
  if (metadata.toolCall !== undefined) {
    metadata.toolCall = toolCallForReaders(metadata.toolCall);
  }
  return { ...entry, metadata };
}

/** Remove payer metadata before delivery on the resource channel. */
export function stripPrivateMetadataFromWire(
  data: WidgetData,
  toolCallForReaders: WireToolCallRule,
): WidgetData {
  if (!isWidgetRecord(data) || !Array.isArray(data.messages)) {
    return data;
  }
  // Everyone reads the shared channel, so it names no provider to anyone.
  return {
    ...data,
    messages: data.messages.map((entry) =>
      withoutWireProviderNames(stripWireMessage(entry, toolCallForReaders)),
    ),
  };
}

/**
 * What the shared channel leaves out and the person who ran the turn still
 * gets, as a second merge event for them alone: the cost of an account's turn
 * and the closed tool calls.
 */
export function projectPrivateTurnData(
  data: WidgetData,
  user: JwtPayloadType,
  toolCallForReaders: WireToolCallRule,
): WidgetData {
  if (!isWidgetRecord(data) || !Array.isArray(data.messages)) {
    return undefined;
  }
  const messages = data.messages.flatMap((entry) => {
    if (
      !isWidgetRecord(entry) ||
      typeof entry.id !== "string" ||
      !isWidgetRecord(entry.metadata)
    ) {
      return [];
    }
    const metadata: Record<string, WidgetData> = {};
    if (!user.isPublic) {
      for (const key of PRIVATE_TURN_COST_KEYS) {
        if (entry.metadata[key] !== undefined) {
          metadata[key] = entry.metadata[key];
        }
      }
      for (const key of NESTED_COST_KEYS) {
        const value = entry.metadata[key];
        if (withoutNestedCost(value) !== value) {
          metadata[key] = value;
        }
      }
    }
    const { toolCall } = entry.metadata;
    // A row sent again for somebody else's turn names its author.
    const ownTurn =
      typeof entry.authorId !== "string" ||
      entry.authorId === creditRefusalAuthor(user);
    if (
      toolCall !== undefined &&
      ownTurn &&
      toolCallForReaders(toolCall) !== toolCall
    ) {
      metadata.toolCall = toolCall;
    }
    return Object.keys(metadata).length > 0 ? [{ id: entry.id, metadata }] : [];
  });
  return messages.length > 0 ? { messages } : undefined;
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
  CreditUsageChannel.GUEST,
  CreditUsageChannel.INCOGNITO,
  CreditUsageChannel.NATIVE,
];

/**
 * The channel label, only when it tells the reader something: a turn sent
 * from a chat window is obvious in a chat window, a CLI/MCP turn is obvious
 * in the CLI. A turn without a channel (channels are recorded since
 * 2026-12-13, and public threads withhold them) has nothing to say. API key, remote instance, cron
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
