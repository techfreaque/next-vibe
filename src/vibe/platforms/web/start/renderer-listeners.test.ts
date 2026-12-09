import "./renderer-listeners.preload";

import { createServer, type Server } from "node:http";
import { connect } from "node:net";

import { describe, expect, it } from "bun:test";

import { closeRecordedListeners } from "./renderer-listeners";

function listen(server: Server): Promise<number> {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve(typeof address === "object" && address !== null ? address.port : 0);
    });
  });
}

describe("renderer listener registry", () => {
  it("closes the renderer's HTTP listener while its in-flight response finishes", async () => {
    const server = createServer((_request, response) => {
      setTimeout(() => response.end("drained"), 300);
    });
    const port = await listen(server);
    // oxlint-disable-next-line restricted/no-raw-fetch -- plain node:http server under test
    const inFlight = fetch(`http://127.0.0.1:${String(port)}/`).then(
      (response) => response.text(),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(closeRecordedListeners()).toBe(1);
    expect(server.listening).toBe(false);
    expect(await inFlight).toBe("drained");
    const fresh = await new Promise<string>((resolve) => {
      const socket = connect(port, "127.0.0.1");
      socket.once("connect", () => {
        socket.destroy();
        resolve("accepted");
      });
      socket.once("error", () => resolve("refused"));
    });
    expect(fresh).toBe("refused");
    expect(closeRecordedListeners()).toBe(0);
  });
});
