import { expect, it } from "bun:test";

import {
  acquireSyncSlot,
  claimSyncSlot,
  isSyncSlotBusy,
  releaseSyncSlot,
} from "./repository";

it("runs a pull requested during an exchange after that exchange releases its lease", async () => {
  const key = "sync-slot-queued-pull";
  const first = await acquireSyncSlot(key);
  let nextStarted = false;
  const next = acquireSyncSlot(key).then((owner) => {
    nextStarted = true;
    return owner;
  });
  try {
    await Promise.resolve();
    expect(nextStarted).toBe(false);
  } finally {
    releaseSyncSlot(key, first);
  }
  const owner = await next;
  try {
    expect(owner).not.toBe(first);
    expect(isSyncSlotBusy(key)).toBe(true);
  } finally {
    releaseSyncSlot(key, owner);
  }
});

it("keeps a replacement sync slot when the previous connection releases it again", () => {
  const key = "sync-slot-test";
  const first = claimSyncSlot(key);
  expect(first).not.toBeNull();
  if (first === null) {
    return;
  }
  expect(claimSyncSlot(key)).toBeNull();

  releaseSyncSlot(key, first);
  const replacement = claimSyncSlot(key);
  expect(replacement).not.toBeNull();
  if (replacement === null) {
    return;
  }

  try {
    releaseSyncSlot(key, first);
    expect(isSyncSlotBusy(key)).toBe(true);
  } finally {
    releaseSyncSlot(key, replacement);
  }
  expect(isSyncSlotBusy(key)).toBe(false);
});
