import { describe, expect, it } from "bun:test";

import { DefaultFolderId } from "../../../../core/execution-context";
import definitions from "../definition";
import { createEndpointLogger } from "next-vibe/logger/server";
import { defaultLocale } from "next-vibe/core/i18n/core/config";

import {
  canProveSendAdmission,
  canResendUnadmittedSend,
  isResendableApproval,
  sendWithOneResend,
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

describe("sendWithOneResend", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const lost = { success: false, noHttpResponse: true } as const;
  const ok = { success: true } as const;

  const run = async (
    data: typeof send,
    admitted: boolean | undefined,
    second: typeof lost | typeof ok = ok,
  ): Promise<{ calls: number; result: { success: boolean } }> => {
    const attempt: { requestId?: string; lostResponseAdmitted?: boolean } = {};
    let calls = 0;
    const result = await sendWithOneResend({
      data,
      attempt,
      signal: new AbortController().signal,
      logger,
      isThreadPendingCreate: notPending,
      sendPost: async () => {
        calls++;
        if (calls === 1) {
          attempt.lostResponseAdmitted = admitted;
          return lost;
        }
        return second;
      },
    });
    return { calls, result };
  };

  it("sends exactly once more, unchanged, when nothing was stored", async () => {
    const { calls, result } = await run(send, false);
    expect(calls).toBe(2);
    expect(result.success).toBe(true);
  });

  it("never sends a third time", async () => {
    const { calls } = await run(send, false, lost);
    expect(calls).toBe(2);
  });

  it("does not resend when the server holds the message or proof was impossible", async () => {
    expect((await run(send, true)).calls).toBe(1);
    expect((await run(send, undefined)).calls).toBe(1);
  });

  it("resends an incognito send once (the server claims its message id)", async () => {
    expect(
      (await run({ ...send, rootFolderId: DefaultFolderId.INCOGNITO }, false))
        .calls,
    ).toBe(2);
  });

  it("never resends a thread still being created", async () => {
    expect(canResendUnadmittedSend(send, (id) => id === threadId)).toBe(false);
  });

  it("does not resend after a user cancel or a server answer", async () => {
    const attempt: { lostResponseAdmitted?: boolean } = {
      lostResponseAdmitted: false,
    };
    const controller = new AbortController();
    controller.abort();
    let calls = 0;
    await sendWithOneResend({
      data: send,
      attempt,
      signal: controller.signal,
      logger,
      isThreadPendingCreate: notPending,
      sendPost: async () => {
        calls++;
        return lost;
      },
    });
    expect(calls).toBe(1);
    calls = 0;
    await sendWithOneResend({
      data: send,
      attempt,
      signal: new AbortController().signal,
      logger,
      isThreadPendingCreate: notPending,
      sendPost: async () => {
        calls++;
        return { success: false };
      },
    });
    expect(calls).toBe(1);
  });
});
