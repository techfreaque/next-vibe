/** Which page finishes a logout the page before it could not. */

import { afterEach, beforeEach, describe, expect, it, jest } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { broadcastAuthChange } from "next-vibe/identity/auth/tab-sync";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  handLogoutToNextPage,
  takeUnfinishedLogout,
} from "./unfinished-logout";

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

describe("a logout its page could not finish", () => {
  it("is finished once, by the page that closed it", () => {
    void handLogoutToNextPage(user.id, never, logger);
    const leftAt = leavePage();
    expect(takeUnfinishedLogout(user, logger, leftAt - 300)).toBe(true);
    expect(takeUnfinishedLogout(user, logger, leftAt - 300)).toBe(false);
  });

  it("is dropped by a later page and by another user", () => {
    void handLogoutToNextPage(user.id, never, logger);
    let leftAt = leavePage();
    expect(takeUnfinishedLogout(user, logger, leftAt + 5_000)).toBe(false);
    expect(stored.size).toBe(0);
    leftAt = leavePage();
    const other = { ...user, id: "00000000-0000-4000-8000-0000000000b9" };
    expect(takeUnfinishedLogout(other, logger, leftAt - 300)).toBe(false);
    expect(stored.size).toBe(0);
  });

  it("is not handed over by a page that only goes to the back cache", () => {
    void handLogoutToNextPage(user.id, never, logger);
    leavePage(true);
    expect(stored.size).toBe(0);
  });
});

describe("a logout that was answered", () => {
  beforeEach(() => {
    // The unanswered logouts above still listen on this page.
    leavePage();
    stored.clear();
  });

  it("is not repeated after a success, nor long after a failure", async () => {
    const id = "00000000-0000-4000-8000-0000000000c1";
    await handLogoutToNextPage(id, Promise.resolve({ success: true }), logger);
    leavePage();
    expect([...stored.values()].join()).not.toContain(id);

    await handLogoutToNextPage(id, Promise.resolve({ success: false }), logger);
    leavePage();
    expect([...stored.values()].join()).toContain(id);
    stored.clear();
    jest.advanceTimersByTime(1_000);
    leavePage();
    expect([...stored.values()].join()).not.toContain(id);
  });

  it("never undoes a sign-in made in the next page", () => {
    void handLogoutToNextPage(user.id, never, logger);
    const leftAt = leavePage();
    broadcastAuthChange("login", logger);
    expect(takeUnfinishedLogout(user, logger, leftAt - 300)).toBe(false);
  });
});
