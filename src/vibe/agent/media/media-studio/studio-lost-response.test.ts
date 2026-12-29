import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { confirmStudioRunStarted } from "next-vibe/agent/media/media-studio/studio-lost-response";

const user: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};
const base = {
  requestId: "fcd92026-b740-46ba-8ead-8eda69c5bb40",
  user,
  logger: createEndpointLogger(false, defaultLocale),
  locale: defaultLocale,
};

describe("confirmStudioRunStarted", () => {
  it("confirms a lost POST once the page is back and its run exists", async () => {
    const asked: string[] = [];
    expect(
      await confirmStudioRunStarted({
        ...base,
        waitUntilReachable: async () => true,
        fetchRun: async (id) => {
          asked.push(id);
          return true;
        },
      }),
    ).toBe(true);
    expect(asked).toEqual([base.requestId]);
  });

  it("keeps the failure when no run carries the request id or the read failed", async () => {
    for (const found of [false, undefined]) {
      expect(
        await confirmStudioRunStarted({
          ...base,
          waitUntilReachable: async () => true,
          fetchRun: async () => found,
        }),
      ).toBe(false);
    }
  });

  it("does not read while the page never came back (unloaded)", async () => {
    let read = false;
    expect(
      await confirmStudioRunStarted({
        ...base,
        waitUntilReachable: async () => false,
        fetchRun: async () => {
          read = true;
          return true;
        },
      }),
    ).toBe(false);
    expect(read).toBe(false);
  });
});
