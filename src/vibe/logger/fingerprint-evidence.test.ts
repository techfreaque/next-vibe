import { expect, it } from "bun:test";

import { fingerprintFromEvidence } from "./fingerprint-evidence";

it("keeps a later event-loop stall from replacing an early sample", () => {
  const message = "[EventLoop] Elevated lag";
  const evidence = {
    schedulerEvidence: "no-dominant-scheduler-counter",
    profileEvidence: "streak-outside-stall",
  };
  const withoutUptime = fingerprintFromEvidence("warn", null, message, [
    evidence,
  ]);
  const fingerprintAt = (uptime: number): string | undefined =>
    fingerprintFromEvidence("warn", null, message, [{ ...evidence, uptime }]);

  expect(withoutUptime).toBeDefined();
  expect(fingerprintAt(21)).toBe(withoutUptime);
  expect(fingerprintAt(1288)).not.toBe(withoutUptime);
  expect(fingerprintAt(1288)).toBe(fingerprintAt(3362));
});
