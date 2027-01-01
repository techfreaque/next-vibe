import { expect, it } from "bun:test";

import { ToolCallReceipts } from "./tool-call-receipts";

it("keeps the same call id of two threads apart", () => {
  const receipts = new ToolCallReceipts<string>();
  const callerToolCallId = "execute-tool:0";
  receipts.set({ threadId: "first", callerToolCallId }, "picture");

  expect(receipts.take({ threadId: "second", callerToolCallId })).toBeUndefined();
  expect(receipts.take({ threadId: "first", callerToolCallId })).toBe("picture");
  expect(receipts.take({ threadId: "first", callerToolCallId })).toBeUndefined();
});
