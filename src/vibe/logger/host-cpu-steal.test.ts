import { describe, expect, it } from "bun:test";

import { fingerprintFromEvidence } from "./fingerprint-evidence";
import { hostBoxLabel } from "./host-box";
import {
  formatHostCpuStealWarningMessage,
  HOST_CPU_STEAL_VENDOR_WARNING,
} from "./host-cpu-steal";

function key(box: string, dayUtc: string, lagMs: number): string | undefined {
  const meta = {
    vendor: "Example Hosting",
    box,
    dayUtc,
    lagMs,
    stallHostCpuStealPct: 75,
    windowHostCpuStealPct: 40,
  };
  const formatted = formatHostCpuStealWarningMessage(
    HOST_CPU_STEAL_VENDOR_WARNING,
    meta,
  );
  return fingerprintFromEvidence("warn", null, formatted, [meta]);
}

describe("host CPU steal vendor warning", () => {
  it("names the HA node even when both nodes share one box label", () => {
    expect(hostBoxLabel("s2", "S1")).toBe("S2");
    expect(hostBoxLabel("s1", "S1")).toBe("S1");
  });

  it("names the vendor, box, and measured steal/lag evidence in the stored message", () => {
    expect(
      formatHostCpuStealWarningMessage(HOST_CPU_STEAL_VENDOR_WARNING, {
        vendor: "Example Hosting",
        box: "node-1",
        stallHostCpuStealPct: 82,
        lagMs: 266,
      }),
    ).toBe(
      "[EventLoop] Lag from host CPU steal on Example Hosting (node-1): 82% steal, 266 ms lag",
    );
    expect(
      formatHostCpuStealWarningMessage(HOST_CPU_STEAL_VENDOR_WARNING, {
        vendor: "unknown",
        box: "node-1",
        windowHostCpuStealPct: 33,
      }),
    ).toBe(
      "[EventLoop] Lag from host CPU steal on the hosting vendor's machine (node-1): 33% steal",
    );
  });

  it("groups one row per box and UTC day with the same fingerprint as the base message", () => {
    const first = key("node-1", "2026-12-11", 140);
    const legacy = fingerprintFromEvidence(
      "warn",
      null,
      HOST_CPU_STEAL_VENDOR_WARNING,
      [{ vendor: "Example Hosting", box: "node-1", dayUtc: "2026-12-11", lagMs: 140 }],
    );
    expect(first).toBeDefined();
    expect(first).toBe(legacy);
    expect(key("node-1", "2026-12-11", 310)).toBe(first);
    expect(key("node-2", "2026-12-11", 140)).not.toBe(first);
    expect(key("node-1", "2026-12-12", 140)).not.toBe(first);
  });
});

describe("edge readiness host CPU steal warning", () => {
  const message = "[client] HA app readiness: renderer paused by host CPU steal";

  it("groups journal, Caddy readiness, and peer admission reports by node and UTC day", () => {
    const journal = {
      reportedBy: "s1",
      unit: "ha-app-readiness@next-vibe-app.service",
      lastSeen: "2026-12-20T03:00:02.631525Z",
      hostRuntimeReceipt: { hostCpuStealPct: "63" },
    };
    const caddy = {
      reportedBy: "s1",
      lastSeen: "2026-12-20T03:03:54.981123456Z",
      hostRuntimeReceipt: {
        edgePath: "/_ha/ready",
        upstreamReadinessDetail: "renderer-deadline-cpu-steal-81pct-942ms",
      },
    };
    const peer = {
      reportedBy: "s1",
      surface: "peer-admission",
      edgePhase: "peer-relay",
      edgeWindowEndedAt: "2026-12-20T03:30:05.344596Z",
      hostRuntimeReceipt: {
        upstreamReadinessDetail: "renderer-deadline-cpu-steal-75pct-874ms",
      },
    };
    const key = fingerprintFromEvidence("warn", null, message, [journal]);
    expect(key).toBeDefined();
    expect(fingerprintFromEvidence("warn", null, message, [caddy])).toBe(key);
    expect(fingerprintFromEvidence("warn", null, message, [peer])).toBe(key);
    const otherNode = fingerprintFromEvidence("warn", null, message, [
      { ...peer, reportedBy: "s2" },
    ]);
    const nextDay = fingerprintFromEvidence("warn", null, message, [
      { ...peer, edgeWindowEndedAt: "2026-12-21T00:00:00.000000Z" },
    ]);
    expect(otherNode).toBeDefined();
    expect(nextDay).toBeDefined();
    expect(otherNode).not.toBe(key);
    expect(nextDay).not.toBe(key);
  });

  it("keeps the existing fingerprint path for reports missing a usable receipt", () => {
    expect(
      fingerprintFromEvidence("warn", null, message, [
        { reportedBy: "s1", lastSeen: "invalid" },
      ]),
    ).toBeUndefined();
  });
});
