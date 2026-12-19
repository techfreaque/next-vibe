import { describe, expect, it } from "bun:test";

import {
  armLostWriteHold,
  holdLostWriteReport,
  type LostWriteSettlement,
  settleLostWrite,
} from "./lost-write-report";

describe("lost write hold (prod kFmo4rJKgq-5Ab6F)", () => {
  const settleAfter = (offline: boolean[]): LostWriteSettlement[] => {
    const signal = new AbortController().signal;
    const settlements: LostWriteSettlement[] = [];
    armLostWriteHold(signal);
    for (const offlineUnsent of offline) {
      holdLostWriteReport(
        signal,
        (settlement) => settlements.push(settlement),
        offlineUnsent,
      );
    }
    settleLostWrite(signal, { recovered: false, settledBy: "resend-failed" });
    return settlements;
  };

  it("says every attempt stayed in an offline browser only when each did", () => {
    expect(settleAfter([true, true])).toEqual([
      {
        recovered: false,
        settledBy: "resend-failed",
        lostAttempts: 2,
        everyAttemptOfflineUnsent: true,
      },
    ]);
    expect(settleAfter([false, true])[0]).toMatchObject({
      everyAttemptOfflineUnsent: false,
    });
  });
});
