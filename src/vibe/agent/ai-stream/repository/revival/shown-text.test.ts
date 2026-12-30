import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { getPubSubAdapter } from "next-vibe/realtime/server/pubsub/index";

import { shownText } from "./shown-text";

const messageId = crypto.randomUUID();
const delta = (offset: number, content: string, id = messageId) => ({
  eventName: "content-delta",
  responseData: { messages: [{ id, content }] },
  payload: { offset },
});

function shown(
  saved: string,
  events: ReturnType<typeof delta>[] | null,
): Promise<string> {
  spyOn(getPubSubAdapter(), "prepareReplay").mockResolvedValue({
    complete: events !== null,
    events: (events ?? []).map((data, index) => ({ seq: index + 1, data })),
  } as never);
  return shownText({
    threadId: crypto.randomUUID(),
    rootFolderId: DefaultFolderId.PRIVATE,
    user: {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    },
    messageId,
    saved,
    savedAt: new Date(),
    logger: createEndpointLogger(false, defaultLocale),
  });
}

describe("the text an open page has", () => {
  afterEach(() => mock.restore());

  it("adds what was sent after the last save", async () => {
    expect(
      await shown("One", [delta(0, "One"), delta(3, " two"), delta(7, " six")]),
    ).toBe("One two six");
  });
  it("ignores other messages and stops at a gap", async () => {
    expect(
      await shown("One", [
        delta(3, " x", crypto.randomUUID()),
        delta(3, " two"),
        delta(12, " late"),
      ]),
    ).toBe("One two");
  });
  it("takes a replaced text whole", async () => {
    expect(
      await shown("Old text", [
        { ...delta(0, "New"), eventName: "content-done" },
        delta(3, " one"),
      ]),
    ).toBe("New one");
  });
  it("keeps the saved text when the history is gone", async () => {
    expect(await shown("One", null)).toBe("One");
  });
});
