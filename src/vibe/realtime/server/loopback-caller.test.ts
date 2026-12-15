import { describe, expect, it } from "bun:test";
import { createServer } from "node:net";

import {
  describeLoopbackCallers,
  parseLoopbackConnections,
} from "./loopback-caller";

const HEADER =
  "  sl  local_address rem_address   st tx_queue rx_queue tr tm->when retrnsmt   uid  timeout inode";

describe("parseLoopbackConnections", () => {
  it("keeps established loopback client sockets that point at the listener", () => {
    // 3000 = 0x0BB8, client port 40000 = 0x9C40
    const table = [
      HEADER,
      "   0: 0100007F:9C40 0100007F:0BB8 01 00000000:00000000 00:00000000 00000000  1000        0 12345 1 0 0 0",
      "   1: 0100007F:0BB8 0100007F:9C40 01 00000000:00000000 00:00000000 00000000  1000        0 12346 1 0 0 0",
      "   2: 0100007F:9C41 0100007F:0BB8 06 00000000:00000000 00:00000000 00000000  1000        0 12347 1 0 0 0",
      "   3: 0A00020F:9C42 0A000210:0BB8 01 00000000:00000000 00:00000000 00000000  1000        0 12348 1 0 0 0",
    ].join("\n");
    expect(parseLoopbackConnections(table, 3000)).toEqual([
      { clientPort: 40000, inode: "12345" },
    ]);
  });
});

describe("describeLoopbackCallers", () => {
  it("names this process as the holder of its own loopback connection", async () => {
    if (process.platform !== "linux") {
      return;
    }
    const server = createServer((socket) => {
      socket.on("data", () => undefined);
    });
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const client = await Bun.connect({
      hostname: "127.0.0.1",
      port,
      socket: { data() {}, open() {}, close() {} },
    });
    const report = await describeLoopbackCallers(port);
    client.end();
    server.close();
    expect(report).toContain(`#${String(process.pid)}:`);
    expect(report).not.toMatch(/[^\x20-\x7E]/);
  });

  it("says when nothing is connected", async () => {
    expect(await describeLoopbackCallers(1)).toMatch(
      /no-open-loopback-connection|proc-unavailable/,
    );
  });
});
