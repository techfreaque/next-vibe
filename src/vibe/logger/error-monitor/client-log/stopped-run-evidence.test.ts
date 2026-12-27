import { expect, it } from "vitest";

import { DefaultFolderId } from "../../../core/execution-context";
import {
  recordStoppedRun,
  recordThreadFinishDelivery,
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

it("keeps the hub's finish sequence next to the cursor from the same folder", async () => {
  const store = memoryStore();
  await recordThreadFinishDelivery(
    THREAD_ID,
    DefaultFolderId.INCOGNITO,
    {
      sequence: 10,
      at: Date.UTC(2026, 11, 27, 18),
      accepted: 1,
      queued: 1,
      dropped: 0,
    },
    store,
  );
  const channelDelivery = JSON.stringify({
    rootFolderId: "incognito",
    channelCursor: 12,
  });
  const evidence = await stoppedRunEvidence(
    [{ ...report[0], channelDelivery }],
    store,
  );
  expect(evidence).toMatchObject({
    latestThreadFinishAt: "2026-12-27T18:00:00.000Z",
    latestThreadFinishSequence: 10,
    latestThreadFinishAccepted: 1,
    latestThreadFinishQueued: 1,
    latestThreadFinishDropped: 0,
    stoppedThreadChannelCursor: 12,
  });
  expect(
    await stoppedRunEvidence(
      [
        {
          ...report[0],
          channelDelivery: { rootFolderId: "private", channelCursor: 12 },
        },
      ],
      store,
    ),
  ).toEqual({ stoppedRun: "none-recorded" });
});
