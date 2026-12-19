/**
 * Destination-group pacing (prod 2026-12-19: 88 reminder mails to Microsoft
 * consumer addresses in 40 s tripped the relay's outbound filter).
 */
import { describe, expect, it } from "vitest";

import {
  reserveLocalSlot,
  SEND_PACE_MAX_WAIT_MS,
  sendPaceGroup,
} from "./send-pace";

describe("send pace", () => {
  it("groups every Microsoft consumer domain together", () => {
    expect(sendPaceGroup("a@outlook.de").key).toBe("microsoft-consumer");
    expect(sendPaceGroup("b@Hotmail.co.uk").key).toBe("microsoft-consumer");
    expect(sendPaceGroup("c@gmail.com").key).toBe("domain:gmail.com");
  });

  it("spaces a burst of 88 to Microsoft at 5 a minute and refuses what is too far out", () => {
    const group = { key: `test-ms-${Date.now()}`, spacingMs: 12_000 };
    const now = 1_000_000;
    const waits: number[] = [];
    for (let i = 0; i < 88; i += 1) {
      waits.push(reserveLocalSlot(group, now, SEND_PACE_MAX_WAIT_MS));
    }
    // Slots at 0, 12 and 24 s fit the 30 s wait; the rest is refused and
    // stays with the caller.
    expect(waits.slice(0, 3)).toEqual([0, 12_000, 24_000]);
    expect(waits.slice(3).every((wait) => wait < 0)).toBe(true);
    // A sequential sender only ever waits one gap.
    expect(reserveLocalSlot(group, now + 24_000, SEND_PACE_MAX_WAIT_MS)).toBe(
      12_000,
    );
  });
});
