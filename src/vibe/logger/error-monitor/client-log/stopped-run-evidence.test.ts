import { expect, it } from "vitest";

import {
  recordStoppedRun,
  type RequestReceiptStore,
} from "../../../realtime/server/request-receipts";
import { clientOccurrenceEvidence } from "./occurrence-evidence";
import { stoppedRunEvidence } from "./request-receipt-evidence";

const THREAD_ID = "cd5e9211-6ecd-40cc-9dc5-d88257364ff3";
const report = [
  { missingAck: "stream-finished-ws-event", threadId: THREAD_ID },
];

function memoryStore(): RequestReceiptStore {
  const values = new Map<string, string>();
  return {
    put: async (key, value) => {
      values.set(key, value);
    },
    get: async (key) => values.get(key) ?? null,
  };
}

it("puts the server's end of the stopped run on the row and its occurrence", async () => {
  const store = memoryStore();
  await recordStoppedRun(
    THREAD_ID,
    {
      by: "run",
      finalState: "idle",
      superseded: false,
      messagesPublishScheduled: true,
      messagesRelayed: false,
      at: Date.UTC(2026, 11, 26, 12),
    },
    store,
  );
  const evidence = await stoppedRunEvidence(report, store);
  expect(evidence).toEqual({
    stoppedRun: "run",
    stoppedRunFinalState: "idle",
    stoppedRunSuperseded: false,
    stoppedRunPublishScheduled: true,
    stoppedRunRelayed: false,
    stoppedRunAt: "2026-12-26T12:00:00.000Z",
  });
  expect(clientOccurrenceEvidence(evidence ? [evidence] : [])).toMatchObject({
    stoppedRun: "run",
    stoppedRunPublishScheduled: true,
  });
});

it("says so when no run recorded an end, and ignores other reports", async () => {
  const store = memoryStore();
  expect(await stoppedRunEvidence(report, store)).toEqual({
    stoppedRun: "none-recorded",
  });
  expect(await stoppedRunEvidence([{ threadId: THREAD_ID }], store)).toBeNull();
});
