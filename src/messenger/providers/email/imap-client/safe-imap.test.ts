import { createServer, Socket } from "node:net";
import { setTimeout as delay } from "node:timers/promises";

import { describe, expect, it, spyOn } from "bun:test";

import { createImap } from "./safe-imap";

/** The first thing the caller hears: the error, or that the login worked. */
function firstOutcome(
  host: string,
  port: number,
  timeouts: { connTimeout: number; socketTimeout?: number } = {
    connTimeout: 500,
  },
): Promise<string> {
  const imap = createImap({
    user: "probe",
    password: "probe",
    host,
    port,
    tls: true,
    tlsOptions: { rejectUnauthorized: false, servername: "localhost" },
    authTimeout: 500,
    ...timeouts,
  });
  return new Promise<string>((resolve) => {
    imap.once("ready", () => resolve("ready"));
    imap.once("error", (error: Error) => resolve(error.message));
    imap.connect();
  });
}

/**
 * A server of this test's own: what listens on a mail port of the machine must
 * not decide the result.
 */
async function silentServer(): Promise<{
  port: number;
  close: () => Promise<void>;
}> {
  const accepted: Socket[] = [];
  const server = createServer((socket) => {
    accepted.push(socket);
    socket.on("error", () => undefined);
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  return {
    port: typeof address === "object" && address ? address.port : 0,
    close: () =>
      new Promise<void>((resolve) => {
        for (const socket of accepted) {
          socket.destroy();
        }
        server.close(() => resolve());
      }),
  };
}

/** A port nothing listens on: opened and closed again just now. */
async function closedPort(): Promise<number> {
  const server = await silentServer();
  await server.close();
  return server.port;
}

describe("createImap", () => {
  it("reports a DNS failure to the caller instead of crashing", async () => {
    // A mailbox address as host: prod crashed on exactly this every ~18 min.
    expect(
      await firstOutcome("hi@example.invalid", await closedPort()),
    ).toContain("ENOTFOUND");
  });

  it("reports a refused connection and survives the late connect timeout", async () => {
    expect(await firstOutcome("127.0.0.1", await closedPort())).toContain(
      "ECONNREFUSED",
    );
    // node-imap's own connect timer fires after this; it must not throw.
    await delay(800);
  });

  it("uses a single address attempt on Bun when an IMAP hostname refuses the connection", async () => {
    const port = await closedPort();
    const connect = spyOn(Socket.prototype, "connect");
    try {
      expect(await firstOutcome("localhost", port)).toContain("ECONNREFUSED");
      expect(connect.mock.calls).toContainEqual([
        expect.objectContaining({ host: "localhost", autoSelectFamily: false }),
      ]);
      await delay(800);
    } finally {
      connect.mockRestore();
    }
  });

  it("gives up on a server that accepts and stays silent", async () => {
    const server = await silentServer();
    try {
      expect(await firstOutcome("127.0.0.1", server.port)).toContain(
        "Timed out while connecting",
      );
    } finally {
      await server.close();
    }
  });

  it("reports the socket timeout of a TLS session to the caller", async () => {
    const server = await silentServer();
    try {
      // The connect timer is out of the way: only the silence limit is left.
      expect(
        await firstOutcome("127.0.0.1", server.port, {
          connTimeout: 60_000,
          socketTimeout: 300,
        }),
      ).toContain("Socket timed out");
    } finally {
      await server.close();
    }
  });
});
