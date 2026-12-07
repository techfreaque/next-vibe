import { describe, expect, it } from "bun:test";

import { DefaultFolderId } from "../../../../core/execution-context";
import definitions from "../definition";
import { canProveSendAdmission } from "./confirm-admitted-send";

const send = definitions.POST.requestSchema.parse(
  definitions.POST.examples.requests?.default,
);
const threadId = send.threadId ?? "";
const notPending = (): boolean => false;

describe("lost stream send admission proof", () => {
  it("proves a send into a thread the server holds", () => {
    expect(threadId).not.toBe("");
    expect(canProveSendAdmission(send, notPending)).toBe(true);
  });

  it("never probes a thread the send may still be creating", () => {
    expect(canProveSendAdmission(send, (id) => id === threadId)).toBe(false);
  });

  it("never probes incognito, other operations or sends without ids", () => {
    expect(
      canProveSendAdmission(
        { ...send, rootFolderId: DefaultFolderId.INCOGNITO },
        notPending,
      ),
    ).toBe(false);
    expect(
      canProveSendAdmission({ ...send, operation: "retry" }, notPending),
    ).toBe(false);
    expect(
      canProveSendAdmission({ ...send, userMessageId: null }, notPending),
    ).toBe(false);
    expect(canProveSendAdmission({ ...send, threadId: "" }, notPending)).toBe(
      false,
    );
  });
});
