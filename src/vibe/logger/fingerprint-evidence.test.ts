import { expect, it } from "bun:test";

import { fingerprintFromEvidence } from "./fingerprint-evidence";

it("groups loopback hub errors by signal and failure without splitting on connections", () => {
  const message = "[KeyedRemoteSignal] hub WS error";
  const legacy = {
    channel: "user/lead/ws-endpoint/tool-control/call-one",
    error: "WebSocket connection to '[hub URL]' failed: Failed to connect",
    everOpened: false,
    drainRequested: false,
  };
  const current = {
    ...legacy,
    channel: "user/another-lead/ws-endpoint/tool-control/call-two",
    signalEvent: "tool-control",
    hubFailurePhase: "handshake",
    hubFailureKind: "connect-failed",
    hubRequestId: "different-request",
    processUptimeMs: 20000,
  };
  const hash = fingerprintFromEvidence("warn", null, message, [legacy]);
  expect(hash).toBeDefined();
  expect(fingerprintFromEvidence("warn", null, message, [current])).toBe(hash);
  expect(fingerprintFromEvidence("warn", null, message, [
    { ...current, hubFailureKind: "http-401" },
  ])).not.toBe(hash);
  expect(fingerprintFromEvidence("warn", null, message, [
    { ...current, signalEvent: "stream-control" },
  ])).not.toBe(hash);
});

it("groups the same extension failure across extension IDs and keeps different causes apart", () => {
  const fingerprint = (id: string, detail: string): string | undefined =>
    fingerprintFromEvidence(
      "error",
      null,
      `[client] Uncaught error [browser-extension: chrome-extension://${id}]: ${detail}`,
      [{ errorSource: "browser-extension", extensionScheme: "chrome-extension" }],
    );
  const failure = "Cannot read properties of undefined (reading 'onMessage')";
  expect(fingerprint("first", failure)).toBeDefined();
  expect(fingerprint("first", failure)).toBe(fingerprint("second", failure));
  expect(fingerprint("first", failure)).not.toBe(
    fingerprint("first", "Extension context invalidated"),
  );
});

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
