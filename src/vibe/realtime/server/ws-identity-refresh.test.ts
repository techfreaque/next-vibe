import { expect, mock, test } from "bun:test";

import { sendWsIdentityRefresh } from "./ws-identity-refresh";

test("a dropped identity notice forces an open socket to replay on reconnect", () => {
  const send = mock(() => 0);
  const terminate = mock(() => undefined);
  expect(sendWsIdentityRefresh({ readyState: 1, send, terminate })).toBe(
    "dropped",
  );
  expect(send).toHaveBeenCalledWith('{"type":"guest-identity-changed"}');
  expect(terminate).toHaveBeenCalledTimes(1);
});

test("queued notices and closing sockets do not restart the connection", () => {
  const terminate = mock(() => undefined);
  expect(
    sendWsIdentityRefresh({ readyState: 1, send: () => -1, terminate }),
  ).toBe("queued");
  expect(
    sendWsIdentityRefresh({ readyState: 3, send: () => 0, terminate }),
  ).toBe("dropped");
  expect(terminate).not.toHaveBeenCalled();
});
