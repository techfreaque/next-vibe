import { describe, expect, it } from "bun:test";

import { DefaultFolderId } from "../../../../core/execution-context";
import definitions from "../definition";
import {
  canProveSendAdmission,
  isResendableApproval,
} from "./confirm-admitted-send";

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

describe("resendable tool approval", () => {
  const decision = {
    messageId: "00000000-0000-4000-8000-0000000000a1",
    confirmed: true,
  };
  const approval = {
    ...send,
    content: "",
    userMessageId: null,
    toolConfirmations: [decision],
  };

  it("resends an approval in a stored thread (the server claims it once)", () => {
    expect(isResendableApproval(approval)).toBe(true);
    expect(
      isResendableApproval({
        ...approval,
        toolConfirmations: [{ ...decision, confirmed: false }],
      }),
    ).toBe(true);
  });

  it("never resends a plain send, an incognito approval or one with uploads", () => {
    expect(isResendableApproval({ ...send, toolConfirmations: null })).toBe(
      false,
    );
    expect(isResendableApproval({ ...send, toolConfirmations: [] })).toBe(
      false,
    );
    expect(
      isResendableApproval({
        ...approval,
        rootFolderId: DefaultFolderId.INCOGNITO,
      }),
    ).toBe(false);
    expect(
      isResendableApproval({
        ...approval,
        attachments: [new File(["x"], "x.txt", { type: "text/plain" })],
      }),
    ).toBe(false);
    expect(isResendableApproval({ ...approval, threadId: "" })).toBe(false);
  });
});
