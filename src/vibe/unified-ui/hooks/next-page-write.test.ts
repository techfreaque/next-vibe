/** Which page finishes a write the page before it could not. */

import { afterEach, beforeEach, describe, expect, it, jest } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { broadcastAuthChange } from "next-vibe/identity/auth/tab-sync";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { sendOrLeaveToNextPage, takeWriteOfLastPage } from "./next-page-write";
import type { UnsentWriteRetry } from "./unsent-write-retry";

const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-0000000000b1",
  leadId: "00000000-0000-4000-8000-0000000000b2",
  roles: [UserPermissionRole.CUSTOMER],
};
const saved = ["window", "document", "sessionStorage"].map(
  (name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
);
const page = new EventTarget();
const stored = new Map<string, string>();

beforeEach(() => {
  jest.useFakeTimers();
  stored.clear();
  const listeners = {
    addEventListener: page.addEventListener.bind(page),
    removeEventListener: page.removeEventListener.bind(page),
  };
  const sessionStorage = {
    getItem: (key: string): string | null => stored.get(key) ?? null,
    setItem: (key: string, value: string): void => {
      stored.set(key, value);
    },
    removeItem: (key: string): void => {
      stored.delete(key);
    },
  };
  for (const [name, value] of [
    ["document", { visibilityState: "visible", ...listeners }],
    ["window", { sessionStorage, ...listeners }],
    ["sessionStorage", sessionStorage],
  ] as const) {
    Object.defineProperty(globalThis, name, {
      configurable: true,
      writable: true,
      value,
    });
  }
});

afterEach(() => {
  jest.useRealTimers();
  for (const [name, descriptor] of saved) {
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
});

function leavePage(persisted = false): number {
  const leftAt = Date.now();
  page.dispatchEvent(Object.assign(new Event("pagehide"), { persisted }));
  page.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));
  return leftAt;
}

const never = new Promise<{ success: boolean }>(() => undefined);

function send(
  owner: string,
  sent: Promise<{ success: boolean }>,
  changes: Record<string, string> = {},
): UnsentWriteRetry {
  let given: UnsentWriteRetry = { idempotent: false };
  void sendOrLeaveToNextPage("test", owner, changes, logger, (retry) => {
    given = retry;
    return sent;
  });
  return given;
}
const take = (who: JwtPrivatePayloadType, startedAt: number): object | null =>
  takeWriteOfLastPage("test", who, logger, startedAt);

describe("a write its page could not finish", () => {
  it("is finished once, by the page that closed it", () => {
    send(user.id, never);
    const leftAt = leavePage();
    expect(take(user, leftAt - 300)).toEqual({});
    expect(take(user, leftAt - 300)).toBeNull();
  });

  it("says when it was left, and leaves the later of two changes", () => {
    const first = send(user.id, never, { view: "flat", voice: "on" });
    send(user.id, never, { view: "threaded" });
    expect(first.leftToNextPage?.()).toBe(false);
    const leftAt = leavePage();
    expect(first.leftToNextPage?.()).toBe(true);
    expect(take(user, leftAt - 300)).toEqual({ view: "threaded", voice: "on" });
  });

  it("is dropped by a later page and by another user", () => {
    send(user.id, never);
    let leftAt = leavePage();
    expect(take(user, leftAt + 5_000)).toBeNull();
    expect(stored.size).toBe(0);
    leftAt = leavePage();
    const other = { ...user, id: "00000000-0000-4000-8000-0000000000b9" };
    expect(take(other, leftAt - 300)).toBeNull();
    expect(stored.size).toBe(0);
  });

  it("is not handed over by a page that only goes to the back cache", () => {
    send(user.id, never);
    leavePage(true);
    expect(stored.size).toBe(0);
  });
});

describe("a write that was answered", () => {
  beforeEach(() => {
    // The unanswered logouts above still listen on this page.
    leavePage();
    stored.clear();
  });

  it("is not repeated after a success, nor long after a failure", async () => {
    const id = "00000000-0000-4000-8000-0000000000c1";
    send(id, Promise.resolve({ success: true }));
    await Promise.resolve();
    await Promise.resolve();
    leavePage();
    expect([...stored.values()].join()).not.toContain(id);

    send(id, Promise.resolve({ success: false }));
    await Promise.resolve();
    await Promise.resolve();
    leavePage();
    expect([...stored.values()].join()).toContain(id);
    stored.clear();
    jest.advanceTimersByTime(1_000);
    leavePage();
    expect([...stored.values()].join()).not.toContain(id);
  });

  it("never undoes a sign-in made in the next page", () => {
    send(user.id, never);
    const leftAt = leavePage();
    broadcastAuthChange("login", logger);
    expect(take(user, leftAt - 300)).toBeNull();
  });
});
