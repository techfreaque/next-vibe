/**
 * What the code below a media tool call can tell the call it works for, without
 * passing it through every provider: the quoted price, the paid request, the
 * moment before the debit and the pause between two polls. Only calls in a stored chat have a
 * scope (media-studio/call-jobs), everything here is a no-op for the others.
 */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import type { UsageAttribution } from "@/credits/db";

import type { ToolCall } from "../../chat/db";
import type { MediaCallReservation } from "../media-studio/call-jobs/db";

export interface MediaCallScope {
  /** Price and model the call was accepted for, before the provider is asked. */
  quoted: (quote: {
    credits: number;
    modelId: UsageAttribution["modelId"];
    apiProvider?: UsageAttribution["apiProvider"];
  }) => void;
  /**
   * Called right before a paid provider request. False once the person has
   * stopped the call: it must not go out any more, and the call has ended.
   */
  order: () => boolean;
  /** Lets go of the reserved credits when another process goes on. */
  reserved: (
    reservation: MediaCallReservation,
    releaseHold: (transferred?: boolean) => Promise<void>,
  ) => void;
  /** True for exactly one of result and Stop. Only then may it be charged. */
  claimDelivery: () => Promise<boolean>;
  /** Never settles once another process has taken the job over. */
  betweenPolls: () => Promise<void>;
}

/** A running chat media call, by the message that shows it. */
export interface OpenMediaCall {
  /** The paid request is out: a Stop cannot take it back any more. */
  ordered: boolean;
  /** Ends a call whose request is not out yet. */
  callOff: () => void;
}

declare global {
  // Shared across the Next.js bundles of one process.
  var __vibeMediaCall: AsyncLocalStorage<MediaCallScope> | undefined;
  var __vibeOpenMediaCalls: Map<string, OpenMediaCall> | undefined;
}

function scope(): AsyncLocalStorage<MediaCallScope> {
  return (globalThis.__vibeMediaCall ??= new AsyncLocalStorage());
}

export function withMediaCall<T>(call: MediaCallScope, work: () => T): T {
  return scope().run(call, work);
}

export function currentMediaCall(): MediaCallScope | undefined {
  return scope().getStore();
}

/**
 * The paid provider request of a generation. A provider bills it once it is
 * out, whatever happens to our connection, so a Stop after it changes nothing
 * for the provider and a Stop before it keeps it from being sent at all.
 */
export function sendMediaOrder<Input, Init, T>(
  send: (input: Input, init?: Init) => Promise<T>,
): (input: Input, init?: Init) => Promise<T> {
  return (input, init) =>
    currentMediaCall()?.order() === false
      ? // The call already answered its Stop: nobody waits for this any more.
        Promise.withResolvers<T>().promise
      : send(input, init);
}

/**
 * A stopped call whose provider goes on: neither cancelled nor failed, its
 * message waits for the file. Any result or error written later ends that.
 */
export function stillBeingMade(toolCall: ToolCall): ToolCall {
  return {
    ...toolCall,
    status: "pending",
    isStopped: true,
    result: undefined,
    error: undefined,
    isPartial: false,
    isInputStreaming: false,
  };
}

/** Media calls of this process that have a stored message to end on. */
export function openMediaCalls(): Map<string, OpenMediaCall> {
  return (globalThis.__vibeOpenMediaCalls ??= new Map());
}
