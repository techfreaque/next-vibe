/**
 * What our edge is to a browser: TLS with HTTP/2 for requests, and HTTP/1.1
 * for a WebSocket. Runs in Node, whose HTTP/2 server serves both on one port.
 * Arguments: port, port of the hub, port of the app, key file, certificate file.
 */

import { readFileSync } from "node:fs";
import { request } from "node:http";
import { createSecureServer } from "node:http2";
import { connect } from "node:net";

const [port, hubPort, appPort, key, cert] = process.argv.slice(2);
const backend = (url) => Number(url.startsWith("/ws") ? hubPort : appPort);

const front = createSecureServer(
  { allowHTTP1: true, key: readFileSync(key), cert: readFileSync(cert) },
  (incoming, outgoing) => {
    const headers = Object.fromEntries(
      Object.entries(incoming.headers).filter(
        ([name]) => !name.startsWith(":"),
      ),
    );
    const forward = request(
      {
        host: "127.0.0.1",
        port: backend(incoming.url),
        path: incoming.url,
        method: incoming.method,
        headers: {
          ...headers,
          host: incoming.headers[":authority"] ?? headers.host,
        },
      },
      (answer) => {
        const kept = Object.entries(answer.headers).filter(
          ([name]) =>
            !["connection", "keep-alive", "transfer-encoding"].includes(name),
        );
        outgoing.writeHead(answer.statusCode, Object.fromEntries(kept));
        answer.pipe(outgoing);
      },
    );
    forward.on("error", () => outgoing.destroy());
    outgoing.on("close", () => forward.destroy());
    incoming.pipe(forward);
  },
);
front.on("upgrade", (incoming, socket, head) => {
  const hub = connect(backend(incoming.url), "127.0.0.1", () => {
    const lines = incoming.rawHeaders.flatMap((name, index) =>
      index % 2 === 0 ? [`${name}: ${incoming.rawHeaders[index + 1]}`] : [],
    );
    hub.write(`GET ${incoming.url} HTTP/1.1\r\n${lines.join("\r\n")}\r\n\r\n`);
    hub.write(head);
    hub.pipe(socket).pipe(hub);
  });
  hub.on("error", () => socket.destroy());
  socket.on("error", () => hub.destroy());
});
front.on("sessionError", () => undefined);
front.listen(Number(port), "127.0.0.1", () => process.stdout.write("ready\n"));
