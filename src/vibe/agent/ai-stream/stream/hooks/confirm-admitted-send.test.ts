import { describe, expect, it, jest, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  failInline,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import * as dom from "next-vibe/ui/lib/dom";
import * as media from "next-vibe/ui/lib/media";
import { setConcurrentDropRetryDelaysForTests } from "next-vibe/unified-ui/hooks/request-retry";
import {
  holdLostWriteReport,
  type LostWriteSettlement,
} from "next-vibe/unified-ui/hooks/lost-write-report";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { IDEMPOTENT_RETENTION_MS } from "next-vibe/core/route/idempotency/constants";
import { DefaultFolderId } from "../../../../core/execution-context";
import { ChatMessageRole } from "../../../chat/enum";
import { useChatStore } from "../../../chat/hooks/store";
import messageDefinition from "../../../chat/threads/[threadId]/messages/[messageId]/definition";
import {
  removeMessage,
  upsertMessage,
} from "../../../chat/threads/[threadId]/messages/hooks/update-messages";
import { buildSseMessageRow } from "../../repository/messages/db-writer/sse-row";
import definitions from "../definition";
import {
  canProveSendAdmission,
  canResendUnadmittedSend,
  confirmSendAdmitted,
  isResendableApproval,
  type SendAttempt,
  sendRefusalFromCheck,
  sendUntilAnswered,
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
      canProveSendAdmission({ ...send, operation: "answer-as-ai" }, notPending),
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

describe("sendUntilAnswered", () => {
  const logger: EndpointLogger = {
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    error: () => undefined,
    vibe: () => undefined,
    isDebugEnabled: false,
  };
  const lost = { success: false, noHttpResponse: true } as const;
  const ok = { success: true } as const;

  const run = async (
    data: typeof send,
    admitted: boolean | undefined,
    second: typeof lost | typeof ok = ok,
  ): Promise<{ calls: number; result: { success: boolean } }> => {
    const attempt: { requestId?: string; lostResponseAdmitted?: boolean } = {};
    let calls = 0;
    const result = await sendUntilAnswered({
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

  it("reports a message given back once, and none that arrived after all", async () => {
    const giveBack = async (
      answer: typeof lost | typeof ok,
      lostInBrowser: boolean,
      admitted?: boolean,
    ): Promise<{ rows: string[]; reports: number }> => {
      const page = new AbortController();
      const rows: string[] = [];
      let reports = 0;
      let isGivenBack = false;
      await sendUntilAnswered({
        data: send,
        attempt: { lostResponseAdmitted: admitted },
        signal: page.signal,
        logger,
        isThreadPendingCreate: notPending,
        givenBack: () => (isGivenBack ? (): number => reports++ : null),
        sendPost: async () => {
          if (lostInBrowser) {
            holdLostWriteReport(page.signal, (settlement) => {
              if (settlement.settledBy === "given-back") {
                settlement.report({});
              } else {
                rows.push(settlement.settledBy);
              }
            });
          }
          isGivenBack = true;
          page.abort();
          return answer;
        },
      });
      return { rows, reports };
    };
    expect(await giveBack(lost, true)).toEqual({ rows: [], reports: 1 });
    // The browser never reported the request that hangs on the dead line.
    expect(await giveBack(lost, false)).toEqual({ rows: [], reports: 1 });
    expect(await giveBack(ok, false)).toEqual({ rows: [], reports: 0 });
    expect((await giveBack(lost, true, true)).reports).toBe(0);
  });

  it("sends exactly once more, unchanged, when nothing was stored", async () => {
    const { calls, result } = await run(send, false);
    expect(calls).toBe(2);
    expect(result.success).toBe(true);
  });

  it.each(["retry", "edit"] as const)(
    "sends a lost %s once more under the same message id",
    async (operation) => {
      const { calls, result } = await run({ ...send, operation }, false);
      expect(calls).toBe(2);
      expect(result.success).toBe(true);
      const stored = await run({ ...send, operation }, true);
      expect(stored.calls).toBe(1);
    },
  );

  it.each([DefaultFolderId.PRIVATE, DefaultFolderId.INCOGNITO])(
    "resends a lost Answer as AI action through the same path in %s",
    async (rootFolderId) => {
      const action = {
        ...send,
        rootFolderId,
        operation: "answer-as-ai" as const,
      };
      expect(await run(action, false)).toEqual({ calls: 2, result: ok });
      expect((await run({ ...action, userMessageId: null }, false)).calls).toBe(
        1,
      );
    },
  );

  it("ends after a copy whose fate nobody can prove", async () => {
    const { calls } = await run(send, false, lost);
    expect(calls).toBe(2);
  });

  it("keeps sending the same message until the server answers, and says so", async () => {
    jest.useFakeTimers();
    try {
      const attempt: SendAttempt = {};
      const sentIds: (string | null | undefined)[] = [];
      let undelivered = 0;
      const sending = sendUntilAnswered({
        data: send,
        attempt,
        signal: new AbortController().signal,
        logger,
        isThreadPendingCreate: notPending,
        onUndelivered: () => {
          undelivered++;
        },
        sendPost: async () => {
          sentIds.push(send.userMessageId);
          attempt.lostResponseAdmitted = false;
          return sentIds.length < 5 ? lost : ok;
        },
      });
      for (let i = 0; i < 60; i++) {
        jest.advanceTimersByTime(1_000);
        for (let k = 0; k < 10; k++) {
          await Promise.resolve();
        }
      }
      expect(await sending).toEqual(ok);
      expect(sentIds).toEqual(Array(5).fill(send.userMessageId));
      expect(undelivered).toBe(4);
    } finally {
      jest.useRealTimers();
    }
  });

  it("Stop ends the copies", async () => {
    const stop = new AbortController();
    const attempt: SendAttempt = {};
    let calls = 0;
    const result = await sendUntilAnswered({
      data: send,
      attempt,
      signal: stop.signal,
      logger,
      isThreadPendingCreate: notPending,
      sendPost: async () => {
        calls++;
        attempt.lostResponseAdmitted = false;
        if (calls === 2) {
          setTimeout(() => stop.abort(), 5);
        }
        return lost;
      },
    });
    expect(result).toEqual(lost);
    expect(calls).toBe(2);
  });

  it("resends a stable multipart send when its successful response body was lost", async () => {
    let calls = 0;
    const result = await sendUntilAnswered({
      data: { ...send, attachments: [new File(["attachment"], "draft.txt")] },
      attempt: { lostResponseAdmitted: false },
      signal: new AbortController().signal,
      logger,
      isThreadPendingCreate: notPending,
      sendPost: async () => {
        calls++;
        return calls === 1
          ? { success: false, interruptedWriteResponse: true }
          : ok;
      },
    });
    expect(calls).toBe(2);
    expect(result).toEqual(ok);
  });

  it.each([
    ["online", true],
    ["cancel", true],
    ["pagehide", true],
    ["online", false],
  ])(
    "holds an interrupted send in a hidden page until %s (multipart: %s)",
    async (finish, multipart) => {
      const documentEvents = new EventTarget();
      const windowEvents = new EventTarget();
      const originalDocument = Object.getOwnPropertyDescriptor(
        globalThis,
        "document",
      );
      const originalWindow = Object.getOwnPropertyDescriptor(
        globalThis,
        "window",
      );
      Object.defineProperties(globalThis, {
        document: { configurable: true, value: documentEvents },
        window: { configurable: true, value: windowEvents },
      });
      const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
        "hidden",
      );
      const online = spyOn(media, "isOnline").mockReturnValue(false);
      const controller = new AbortController();
      let calls = 0;
      try {
        const result = sendUntilAnswered({
          data: multipart
            ? { ...send, attachments: [new File(["attachment"], "draft.txt")] }
            : send,
          attempt: { lostResponseAdmitted: false },
          signal: controller.signal,
          logger,
          isThreadPendingCreate: notPending,
          sendPost: async () => {
            calls += 1;
            return calls === 1 ? lost : ok;
          },
        });
        await Promise.resolve();
        expect(calls).toBe(1);
        visibility.mockReturnValue("visible");
        documentEvents.dispatchEvent(new Event("visibilitychange"));
        expect(calls).toBe(1);

        if (finish === "online") {
          online.mockReturnValue(true);
          windowEvents.dispatchEvent(new Event("online"));
          await Promise.resolve();
          expect(calls).toBe(1);
        } else if (finish === "cancel") {
          controller.abort();
        } else {
          windowEvents.dispatchEvent(
            Object.assign(new Event("pagehide"), { persisted: false }),
          );
        }
        expect(await result).toEqual(finish === "online" ? ok : lost);
        expect(calls).toBe(finish === "online" ? 2 : 1);
      } finally {
        controller.abort();
        visibility.mockRestore();
        online.mockRestore();
        if (originalDocument) {
          Object.defineProperty(globalThis, "document", originalDocument);
        } else {
          Reflect.deleteProperty(globalThis, "document");
        }
        if (originalWindow) {
          Object.defineProperty(globalThis, "window", originalWindow);
        } else {
          Reflect.deleteProperty(globalThis, "window");
        }
      }
    },
  );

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

  // Prod ilLmuyKrav3XCDU0 2027-01-02: Firefox lost a private chat's upload
  // twice, the tab came back hours later and the third copy was never sent.
  it("resends an incognito send when the page returns hours later", async () => {
    const now = spyOn(Date, "now").mockReturnValue(0);
    try {
      let calls = 0;
      const result = await sendUntilAnswered({
        data: { ...send, rootFolderId: DefaultFolderId.INCOGNITO },
        attempt: { lostResponseAdmitted: false },
        signal: new AbortController().signal,
        logger,
        sendPost: async () => {
          calls += 1;
          if (calls > 1) {
            return ok;
          }
          now.mockReturnValue(3 * 60 * 60 * 1000);
          return lost;
        },
      });
      expect(result).toBe(ok);
      expect(calls).toBe(2);
    } finally {
      now.mockRestore();
    }
  });

  it("keeps an unconfirmed incognito send from replaying after its claim expires", async () => {
    const now = spyOn(Date, "now").mockReturnValue(0);
    try {
      let calls = 0;
      const result = await sendUntilAnswered({
        data: { ...send, rootFolderId: DefaultFolderId.INCOGNITO },
        attempt: { lostResponseAdmitted: false },
        signal: new AbortController().signal,
        logger,
        sendPost: async () => {
          calls += 1;
          now.mockReturnValue(IDEMPOTENT_RETENTION_MS);
          return lost;
        },
      });
      expect(result).toBe(lost);
      expect(calls).toBe(1);
    } finally {
      now.mockRestore();
    }
  });

  it.each(["claim expires", "caller cancels"])(
    "does not dispatch a prepared upload when the %s during the file read",
    async (finish) => {
      const now = spyOn(Date, "now").mockReturnValue(0);
      const controller = new AbortController();
      const source = new File(["draft"], "draft.txt");
      Object.defineProperty(source, "stream", {
        value: () =>
          new ReadableStream<Uint8Array>({
            start(stream): void {
              if (finish === "claim expires") {
                now.mockReturnValue(IDEMPOTENT_RETENTION_MS);
              } else {
                controller.abort();
              }
              stream.enqueue(new TextEncoder().encode("draft"));
              stream.close();
            },
          }),
      });
      let calls = 0;
      try {
        const result = await sendUntilAnswered({
          data: {
            ...send,
            rootFolderId: DefaultFolderId.INCOGNITO,
            attachments: [source],
          },
          attempt: { lostResponseAdmitted: false },
          signal: controller.signal,
          logger,
          sendPost: async () => {
            calls += 1;
            return lost;
          },
        });
        expect(result).toBe(lost);
        expect(calls).toBe(1);
      } finally {
        now.mockRestore();
      }
    },
  );

  it("backs off an isolated multipart send before reusing its stable message ID", async () => {
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const originalWindow = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    Object.defineProperties(globalThis, {
      document: { configurable: true, value: new EventTarget() },
      window: { configurable: true, value: new EventTarget() },
    });
    const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
      "visible",
    );
    const online = spyOn(media, "isOnline").mockReturnValue(true);
    const controller = new AbortController();
    const attempt = { requestId: "upload", lostResponseAdmitted: false };
    const data = {
      ...send,
      rootFolderId: DefaultFolderId.INCOGNITO,
      attachments: [new File(["attachment"], "draft.txt")],
    };
    let calls = 0;
    setConcurrentDropRetryDelaysForTests([25]);
    try {
      const resumed = sendUntilAnswered({
        data,
        attempt,
        signal: controller.signal,
        logger,
        sendPost: async () => {
          calls += 1;
          if (calls === 1) {
            return lost;
          }
          return ok;
        },
      });
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
      expect(calls).toBe(1);
      expect(await resumed).toBe(ok);
      expect(calls).toBe(2);
    } finally {
      controller.abort();
      setConcurrentDropRetryDelaysForTests();
      visibility.mockRestore();
      online.mockRestore();
      if (originalDocument) {
        Object.defineProperty(globalThis, "document", originalDocument);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (originalWindow) {
        Object.defineProperty(globalThis, "window", originalWindow);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
    }
  });

  it.each([
    [DefaultFolderId.INCOGNITO, ChatMessageRole.ASSISTANT],
    [DefaultFolderId.INCOGNITO, ChatMessageRole.ERROR],
    [DefaultFolderId.PRIVATE, ChatMessageRole.ASSISTANT],
    [DefaultFolderId.PRIVATE, ChatMessageRole.USER],
  ] satisfies [DefaultFolderId, ChatMessageRole][])(
    "keeps a %s send whose sequenced %s arrived over the socket after the POST failed",
    async (rootFolderId, role) => {
      const data = {
        ...send,
        rootFolderId,
        attachments: [new File(["attachment"], "draft.txt")],
      };
      const parentId = data.userMessageId ?? "";
      expect(parentId).not.toBe("");
      const context = {
        data,
        user: {
          isPublic: true as const,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        logger,
        locale: defaultLocale,
        // The new thread's send check finds nothing stored yet.
        readMessage: async (): Promise<boolean> => false,
      };
      const placeholder = buildSseMessageRow({
        id: crypto.randomUUID(),
        threadId,
        parentId,
        role: ChatMessageRole.ASSISTANT,
        metadata: { isOptimistic: true },
      });
      const reply = buildSseMessageRow({
        ...placeholder,
        id: role === ChatMessageRole.USER ? parentId : crypto.randomUUID(),
        role,
        parentId: role === ChatMessageRole.USER ? null : parentId,
        sequenceId: crypto.randomUUID(),
        metadata: {},
      });
      const localError = buildSseMessageRow({
        ...reply,
        id: crypto.randomUUID(),
        role: ChatMessageRole.ERROR,
        metadata: { isLocalOnly: true },
      });
      useChatStore.getState().markThreadPendingCreate(threadId);
      upsertMessage(threadId, data.rootFolderId, logger, placeholder);
      upsertMessage(threadId, data.rootFolderId, logger, localError);
      try {
        expect(await confirmSendAdmitted(context)).toBe(false);
        const attempt: { lostResponseAdmitted?: boolean } = {
          lostResponseAdmitted: false,
        };
        let calls = 0;
        const result = await sendUntilAnswered({
          data,
          attempt,
          signal: new AbortController().signal,
          logger,
          sendPost: async () => {
            calls += 1;
            upsertMessage(threadId, data.rootFolderId, logger, reply);
            return lost;
          },
        });
        expect(result).toBe(lost);
        expect(calls).toBe(1);
        expect(attempt.lostResponseAdmitted).toBe(true);
        expect(await confirmSendAdmitted(context)).toBe(true);
      } finally {
        useChatStore.getState().clearThreadPendingCreate(threadId);
        removeMessage(threadId, data.rootFolderId, logger, placeholder.id);
        removeMessage(threadId, data.rootFolderId, logger, localError.id);
        removeMessage(threadId, data.rootFolderId, logger, reply.id);
      }
    },
  );

  it("proves a new thread's lost send by its exact message, never the latest page", async () => {
    const reads: { threadId: string; messageId: string }[] = [];
    const context = {
      data: send,
      user: {
        isPublic: true as const,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      },
      logger,
      locale: defaultLocale,
      isThreadPendingCreate: (id: string): boolean => id === threadId,
    };
    expect(
      await confirmSendAdmitted({
        ...context,
        readMessage: async ({ threadId: readThreadId, messageId }) => {
          reads.push({ threadId: readThreadId, messageId });
          return true;
        },
      }),
    ).toBe(true);
    expect(reads).toEqual([{ threadId, messageId: send.userMessageId ?? "" }]);
    expect(
      await confirmSendAdmitted({
        ...context,
        readMessage: async () => false,
      }),
    ).toBe(false);
    // Not found: the send is sent again with its id; the server ignores a
    // copy of a stored message (runAutoQueueBranch).
    expect(canResendUnadmittedSend(send, (id) => id === threadId)).toBe(true);
  });

  it("stops asking about a send that ended, over a line that never answers", async () => {
    const copy = new AbortController();
    const asked = confirmSendAdmitted({
      data: send,
      user: {
        isPublic: true as const,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      },
      logger,
      locale: defaultLocale,
      isThreadPendingCreate: () => true,
      readMessage: () => new Promise(() => undefined),
      signal: copy.signal,
    });
    expect(
      await Promise.race([
        asked,
        new Promise((resolve) => setTimeout(() => resolve("waiting"), 20)),
      ]),
    ).toBe("waiting");
    copy.abort();
    expect(await asked).toBe(false);
  });

  it("never proves a lost incognito send by a server read", async () => {
    let reads = 0;
    expect(
      await confirmSendAdmitted({
        data: { ...send, rootFolderId: DefaultFolderId.INCOGNITO },
        user: {
          isPublic: true as const,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        logger,
        locale: defaultLocale,
        isThreadPendingCreate: () => true,
        readMessage: async () => {
          reads += 1;
          return true;
        },
      }),
    ).toBe(false);
    expect(reads).toBe(0);
  });

  it("asks the server, not the browser's storage, for the refusal of a lost incognito send", async () => {
    const ask = messageDefinition.GET.useClientRoute;
    const urlPathParams = {
      threadId,
      messageId: send.userMessageId ?? threadId,
    };
    const rootFolderId = DefaultFolderId.INCOGNITO;
    const base = { urlPathParams, locale: defaultLocale, logger };
    expect(
      await ask?.({ ...base, data: { rootFolderId, admissionCheck: true } }),
    ).toBe(false);
    expect(await ask?.({ ...base, data: { rootFolderId } })).toBe(true);
  });

  it("resends the first send of a new stored thread once (prod MC8EMYt1tqiS9GYk)", async () => {
    expect(canResendUnadmittedSend(send, (id) => id === threadId)).toBe(true);
    expect(
      canResendUnadmittedSend(
        { ...send, rootFolderId: DefaultFolderId.INCOGNITO },
        () => true,
      ),
    ).toBe(true);
    expect(
      canResendUnadmittedSend({ ...send, userMessageId: null }, () => true),
    ).toBe(false);
    const attempt: { requestId?: string; lostResponseAdmitted?: boolean } = {};
    let calls = 0;
    const result = await sendUntilAnswered({
      data: send,
      attempt,
      signal: new AbortController().signal,
      logger,
      isThreadPendingCreate: (id) => id === threadId,
      sendPost: async () => {
        calls++;
        if (calls === 1) {
          attempt.lostResponseAdmitted = false;
          return { success: false, noHttpResponse: true };
        }
        return { success: true };
      },
    });
    expect(calls).toBe(2);
    expect(result.success).toBe(true);
  });

  it("keeps a replay admitted while its second HTTP response was lost", async () => {
    const data = { ...send, rootFolderId: DefaultFolderId.INCOGNITO };
    const reply = buildSseMessageRow({
      id: crypto.randomUUID(),
      threadId,
      parentId: data.userMessageId,
      role: ChatMessageRole.ASSISTANT,
      sequenceId: crypto.randomUUID(),
    });
    const attempt: { lostResponseAdmitted?: boolean } = {
      lostResponseAdmitted: false,
    };
    let calls = 0;
    try {
      const result = await sendUntilAnswered({
        data,
        attempt,
        signal: new AbortController().signal,
        logger,
        sendPost: async () => {
          calls += 1;
          if (calls === 2) {
            upsertMessage(threadId, data.rootFolderId, logger, reply);
          }
          return lost;
        },
      });
      expect(result).toBe(lost);
      expect(calls).toBe(2);
      expect(attempt.lostResponseAdmitted).toBe(true);
    } finally {
      removeMessage(threadId, data.rootFolderId, logger, reply.id);
    }
  });

  it("does not resend after a user cancel or a server answer", async () => {
    const attempt: { lostResponseAdmitted?: boolean } = {
      lostResponseAdmitted: false,
    };
    const controller = new AbortController();
    controller.abort();
    let calls = 0;
    await sendUntilAnswered({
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
    await sendUntilAnswered({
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

describe("sendUntilAnswered lost-send report", () => {
  const logger: EndpointLogger = {
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    error: () => undefined,
    vibe: () => undefined,
    isDebugEnabled: false,
  };
  const lost = { success: false, noHttpResponse: true } as const;
  const ok = { success: true } as const;

  // Each lost attempt holds its report the way callApi does.
  const run = async (
    data: typeof send,
    admitted: boolean | undefined,
    second:
      | typeof lost
      | typeof ok
      | {
          readonly success: false;
          readonly errorType: { readonly errorCode: number };
        },
  ): Promise<{ calls: number; settlements: LostWriteSettlement[] }> => {
    const attempt: { requestId?: string; lostResponseAdmitted?: boolean } = {};
    const signal = new AbortController().signal;
    const settlements: LostWriteSettlement[] = [];
    let calls = 0;
    await sendUntilAnswered({
      data,
      attempt,
      signal,
      logger,
      isThreadPendingCreate: notPending,
      sendPost: async () => {
        calls++;
        const outcome = calls === 1 ? lost : second;
        if (outcome === lost) {
          expect(holdLostWriteReport(signal, (s) => settlements.push(s))).toBe(
            true,
          );
        }
        if (calls === 1) {
          attempt.lostResponseAdmitted = admitted;
        }
        return outcome;
      },
    });
    return { calls, settlements };
  };

  it("counts a loss the one resend delivered, never an error", async () => {
    const { calls, settlements } = await run(send, false, ok);
    expect(calls).toBe(2);
    expect(settlements).toEqual([
      { recovered: true, settledBy: "resend-succeeded", lostAttempts: 1 },
    ]);
  });

  it("reports one loss when the resend is lost too", async () => {
    const { settlements } = await run(send, false, lost);
    expect(settlements).toEqual([
      {
        recovered: false,
        settledBy: "resend-failed",
        lostAttempts: 2,
        everyAttemptOfflineUnsent: false,
      },
    ]);
  });

  it("reports at once when the send cannot be resent", async () => {
    const { calls, settlements } = await run(send, undefined, ok);
    expect(calls).toBe(1);
    expect(settlements).toEqual([
      {
        recovered: false,
        settledBy: "not-resendable",
        lostAttempts: 1,
        everyAttemptOfflineUnsent: false,
      },
    ]);
  });

  it("does not resend a file the browser cannot read whole; names it instead", async () => {
    const readable = new File(["ok"], "a.txt", { type: "text/plain" });
    const gone = new File(["0123456789"], "b.jpg", { type: "image/jpeg" });
    Object.defineProperty(gone, "stream", {
      value: () =>
        new ReadableStream<Uint8Array>({
          pull(controller): void {
            controller.error(
              new DOMException("file changed", "NotReadableError"),
            );
          },
        }),
    });
    const { calls, settlements } = await run(
      { ...send, attachments: [readable, gone] },
      false,
      ok,
    );
    expect(calls).toBe(1);
    expect(settlements).toEqual([
      {
        recovered: false,
        settledBy: "attachment-file-gone",
        lostAttempts: 1,
        everyAttemptOfflineUnsent: false,
        evidence: {
          unreadableAttachmentIndex: 1,
          unreadableAttachmentBytes: 10,
          unreadableAttachmentBytesRead: 0,
          unreadableAttachmentErrorName: "NotReadableError",
          attachmentCount: 2,
        },
      },
    ]);
  });

  it("resends attachments the browser reads whole as in-memory copies (prod kFmo4rJKgq-5Ab6F)", async () => {
    const picked = new File(["hello"], "a.txt", { type: "text/plain" });
    const data = { ...send, attachments: [picked] };
    const { calls, settlements } = await run(data, false, ok);
    expect(calls).toBe(2);
    const resent = data.attachments[0];
    expect(resent).not.toBe(picked);
    expect(resent?.name).toBe("a.txt");
    expect(resent?.type).toBe(picked.type);
    expect(await resent?.text()).toBe("hello");
    expect(settlements).toEqual([
      { recovered: true, settledBy: "resend-succeeded", lostAttempts: 1 },
    ]);
  });

  it("names the in-memory resend when it is lost too", async () => {
    const { settlements } = await run(
      {
        ...send,
        attachments: [new File(["hello"], "a.txt", { type: "text/plain" })],
      },
      false,
      lost,
    );
    expect(settlements).toEqual([
      {
        recovered: false,
        settledBy: "resend-failed",
        lostAttempts: 2,
        everyAttemptOfflineUnsent: false,
        evidence: { resendAttachmentsInMemory: 1, attachmentCount: 1 },
      },
    ]);
  });

  it("treats a clean 4xx server refusal on the resend as server-answered instead of resend-failed (prod p8jkhGbpP2IoS0Ok)", async () => {
    const refusal = failInline({
      message: "Not enough credits",
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
    const { calls, settlements } = await run(send, false, refusal);
    expect(calls).toBe(2);
    expect(settlements).toEqual([
      { recovered: true, settledBy: "server-answered", lostAttempts: 1 },
    ]);
  });

  it("holds nothing for a write nobody resends", () => {
    expect(
      holdLostWriteReport(new AbortController().signal, () => undefined),
    ).toBe(false);
    expect(holdLostWriteReport(undefined, () => undefined)).toBe(false);
  });
});

describe("refusal of a send whose answer the browser lost (prod MC8EMYt1tqiS9GYk)", () => {
  const refusal = failInline({
    message: "Not enough credits",
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  });
  const user = {
    isPublic: true as const,
    leadId: "00000000-0000-4000-8000-000000000002",
    roles: [],
  };
  const logger: EndpointLogger = {
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    error: () => undefined,
    vibe: () => undefined,
    isDebugEnabled: false,
  };

  it("takes any 4xx but not-found from the message check as the refusal", () => {
    expect(sendRefusalFromCheck(refusal)).toBe(refusal);
    expect(
      sendRefusalFromCheck(
        failInline({
          message: "Message not found",
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
      ),
    ).toBeNull();
    expect(
      sendRefusalFromCheck({
        ...failInline({
          message: "Failed to fetch",
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        }),
        noHttpResponse: true as const,
      }),
    ).toBeNull();
    expect(
      sendRefusalFromCheck({ ...refusal, noHttpResponse: true as const }),
    ).toBe(null);
  });

  it.each([DefaultFolderId.INCOGNITO, DefaultFolderId.PRIVATE])(
    "passes the server's refusal of a lost %s send to the caller",
    async (rootFolderId) => {
      const refusals: string[] = [];
      const admitted = await confirmSendAdmitted({
        data: { ...send, rootFolderId },
        user,
        logger,
        locale: defaultLocale,
        isThreadPendingCreate: () => true,
        readMessage: async ({ onRefusal }) => {
          onRefusal?.(refusal);
          return false;
        },
        onRefusal: (answer) => refusals.push(answer.errorType.errorKey),
      });
      expect(admitted).toBe(false);
      expect(refusals).toEqual([ErrorResponseTypes.PAYMENT_REQUIRED.errorKey]);
    },
  );

  it("checks the exact send refusal even if its thread was never created", async () => {
    const fetch = spyOn(apiClient, "fetch").mockResolvedValue(
      failInline({
        message: "Thread not found",
        errorType: ErrorResponseTypes.NOT_FOUND,
      }),
    );
    const refusals: string[] = [];
    try {
      const admitted = await confirmSendAdmitted({
        data: { ...send, rootFolderId: DefaultFolderId.PRIVATE },
        user,
        logger,
        locale: defaultLocale,
        isThreadPendingCreate: notPending,
        readMessage: async ({ onRefusal }) => {
          onRefusal?.(refusal);
          return false;
        },
        onRefusal: (answer) => refusals.push(answer.errorType.errorKey),
      });
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(admitted).toBe(false);
      expect(refusals).toEqual([ErrorResponseTypes.PAYMENT_REQUIRED.errorKey]);
    } finally {
      fetch.mockRestore();
    }
  });

  it("does not resend a refused send and counts the loss as answered", async () => {
    const attempt: SendAttempt = {};
    const signal = new AbortController().signal;
    const settlements: LostWriteSettlement[] = [];
    let calls = 0;
    const lost = { success: false, noHttpResponse: true } as const;
    const result = await sendUntilAnswered({
      data: send,
      attempt,
      signal,
      logger,
      isThreadPendingCreate: notPending,
      sendPost: async () => {
        calls += 1;
        holdLostWriteReport(signal, (settled) => settlements.push(settled));
        // callApi's lost-write check ran and the server returned its 402.
        attempt.lostResponseAdmitted = false;
        attempt.serverRefusal = refusal;
        return lost;
      },
    });
    expect(result).toBe(lost);
    expect(calls).toBe(1);
    expect(attempt.serverRefusal).toBe(refusal);
    expect(settlements).toEqual([
      { recovered: true, settledBy: "server-answered", lostAttempts: 1 },
    ]);
  });
});
