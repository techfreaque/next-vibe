import { describe, expect, it } from "bun:test";

import { fingerprintFromEvidence } from "./fingerprint-evidence";
import { HOST_CPU_STEAL_VENDOR_WARNING } from "./host-cpu-steal";

function key(box: string, dayUtc: string, lagMs: number): string | undefined {
  return fingerprintFromEvidence("warn", null, HOST_CPU_STEAL_VENDOR_WARNING, [
    { vendor: "Example Hosting", box, dayUtc, lagMs, windowHostCpuStealPct: 40 },
  ]);
}

describe("host CPU steal vendor warning", () => {
  it("groups one row per box and UTC day, whatever the measurements", () => {
    const first = key("node-1", "2026-12-11", 140);
    expect(first).toBeDefined();
    expect(key("node-1", "2026-12-11", 310)).toBe(first);
    expect(key("node-2", "2026-12-11", 140)).not.toBe(first);
    expect(key("node-1", "2026-12-12", 140)).not.toBe(first);
  });
});
