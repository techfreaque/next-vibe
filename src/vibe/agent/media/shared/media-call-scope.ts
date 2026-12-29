/**
 * What the code below a media tool call can tell the call it works for, without
 * passing it through every provider: the quoted price, the moment before the
 * debit and the pause between two polls. Only calls in a stored chat have a
 * scope (media-studio/call-jobs), everything here is a no-op for the others.
 */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import type { UsageAttribution } from "@/credits/db";

import type { MediaCallReservation } from "../media-studio/call-jobs/db";

export interface MediaCallScope {
  /** Price and model the call was accepted for, before the provider is asked. */
  quoted: (quote: {
    credits: number;
    modelId: UsageAttribution["modelId"];
  }) => void;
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

declare global {
  // Shared across the Next.js bundles of one process.
  var __vibeMediaCall: AsyncLocalStorage<MediaCallScope> | undefined;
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
