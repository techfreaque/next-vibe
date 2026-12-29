import { describe, expect, it } from "bun:test";
import {
  ErrorResponseTypes,
  failInline,
  success,
} from "next-vibe/core/route/response.schema";
import type { RequestReceiptStore } from "next-vibe/realtime/server/request-receipts";

import { recallSendRefusal, rememberSendRefusal } from "./send-answer";

function memoryStore(): RequestReceiptStore & { keys: string[] } {
  const values = new Map<string, string>();
  return {
    keys: [],
    async put(key, value) {
      this.keys.push(key);
      values.set(key, value);
    },
    async get(key) {
      return values.get(key) ?? null;
    },
  };
}

const messageId = "00000000-0000-4000-8000-0000000000c1";
const guest = {
  isPublic: true as const,
  leadId: "00000000-0000-4000-8000-0000000000a1",
  roles: [],
};
const otherGuest = {
  ...guest,
  leadId: "00000000-0000-4000-8000-0000000000a2",
};
const send = { operation: "send", userMessageId: messageId };
const creditRefusal = {
  ...failInline({
    message: "Not enough credits",
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  }),
  expected: true,
};

describe("send refusal kept for a lost answer (prod MC8EMYt1tqiS9GYk)", () => {
  it("returns a send's 4xx refusal to its sender only, as the expected answer of the check", async () => {
    const store = memoryStore();
    await rememberSendRefusal(guest, send, creditRefusal, store);
    const recalled = await recallSendRefusal(guest, messageId, store);
    expect(recalled?.errorType.errorCode).toBe(402);
    expect(String(recalled?.message)).toBe("Not enough credits");
    expect(recalled?.expected).toBe(true);
    expect(store.keys).toHaveLength(1);
    expect(await recallSendRefusal(otherGuest, messageId, store)).toBeNull();
  });

  it("keeps nothing for success, 5xx, other operations or sends without an id", async () => {
    const store = memoryStore();
    await rememberSendRefusal(guest, send, success({ ok: true }), store);
    await rememberSendRefusal(
      guest,
      send,
      failInline({
        message: "Server error",
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
      store,
    );
    await rememberSendRefusal(
      guest,
      { operation: "answer-as-ai", userMessageId: messageId },
      creditRefusal,
      store,
    );
    await rememberSendRefusal(
      guest,
      { operation: "send", userMessageId: null },
      creditRefusal,
      store,
    );
    expect(store.keys).toEqual([]);
  });

  it("ignores a stored value that is not an error envelope", async () => {
    const store = memoryStore();
    await store.put(`send-answer:lead:${guest.leadId}:${messageId}`, "{}", 1);
    expect(await recallSendRefusal(guest, messageId, store)).toBeNull();
  });
});
