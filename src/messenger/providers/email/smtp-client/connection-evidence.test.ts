import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer, type Socket } from "node:net";

import { expect, it } from "bun:test";
import { createTransport } from "nodemailer";

import {
  smtpConnectionLogger,
  smtpTimeoutEvidence,
  withSmtpConnectionEvidence,
} from "./connection-evidence";

it("correlates concurrent missing greetings with their own SMTP sockets", async () => {
  const sockets: Socket[] = [];
  const peerPorts: number[] = [];
  const server = createServer((socket) => {
    sockets.push(socket);
    peerPorts.push(socket.remotePort ?? 0);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const address = server.address();
    assert(address && typeof address !== "string");
    const transport = createTransport({
      host: "127.0.0.1",
      port: address.port,
      connectionTimeout: 2000,
      greetingTimeout: 100,
      logger: smtpConnectionLogger,
    });
    const results = await Promise.allSettled([
      withSmtpConnectionEvidence(() => transport.verify()),
      withSmtpConnectionEvidence(() => transport.verify()),
    ]);

    const ports = results.map((result) => {
      const evidence =
        result.status === "rejected" && result.reason instanceof Error
          ? smtpTimeoutEvidence(result.reason).occurrenceEvidence
          : undefined;
      expect(evidence).toEqual({
        smtpTimeoutType: "GREETING_TIMEOUT",
        smtpAttemptToConnectMs: expect.any(Number),
        smtpGreetingWaitMs: expect.any(Number),
        smtpLocalPort: expect.any(Number),
      });
      expect(evidence?.smtpGreetingWaitMs).toBeGreaterThan(0);
      return evidence?.smtpLocalPort ?? 0;
    });
    expect(ports.toSorted()).toEqual(peerPorts.toSorted());
  } finally {
    for (const socket of sockets) {
      socket.destroy();
    }
    server.close();
    await once(server, "close");
  }
});
