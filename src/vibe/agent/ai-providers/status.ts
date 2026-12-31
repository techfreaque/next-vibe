import type { ProviderKeyReading } from "@/finance/sources/provider-balance";

import type { ProviderKeyStatus } from "./schema";

/** One status per key: what the provider said, then what running requests met. */
export function providerKeyStatus(input: {
  hasKey: boolean;
  /** A change of the key that the running server has not loaded. */
  pending: "saved" | "removed" | null;
  reading: ProviderKeyReading | null;
  pausedUntil: number | null;
}): Pick<ProviderKeyStatus, "state" | "balance" | "pausedUntil" | "detail"> {
  const { hasKey, pending, reading, pausedUntil } = input;
  const status = {
    balance: reading && "balance" in reading ? (reading.balance ?? null) : null,
    pausedUntil:
      pausedUntil === null ? null : new Date(pausedUntil).toISOString(),
    detail: reading?.state === "unreachable" ? reading.detail : null,
  };
  if (pending) {
    return { ...status, state: pending === "saved" ? "restart" : "removed" };
  }
  if (!hasKey) {
    return { ...status, state: "missing" };
  }
  if (reading?.state === "rejected") {
    return { ...status, state: "rejected" };
  }
  const { balance } = status;
  if (balance && balance.amount <= 0) {
    return { ...status, state: "empty" };
  }
  if (pausedUntil !== null) {
    return { ...status, state: "paused" };
  }
  if (
    balance &&
    balance.lowBelow !== null &&
    balance.amount <= balance.lowBelow
  ) {
    return { ...status, state: "low" };
  }
  if (reading?.state === "unreachable") {
    return { ...status, state: "unreachable" };
  }
  return {
    ...status,
    state: reading?.state === "working" ? "working" : "saved",
  };
}
