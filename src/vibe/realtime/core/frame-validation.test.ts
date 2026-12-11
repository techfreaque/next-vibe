import { expect, mock, test } from "bun:test";

import { parseWsClientMessage } from "./types";

test("distinguishes unreadable client frames from rejected frame shapes", () => {
  const report = mock();
  expect(parseWsClientMessage("{", report)).toBeNull();
  expect(report).toHaveBeenLastCalledWith(["frame"], "json");

  expect(parseWsClientMessage('{"type":"unsubscribe"}', report)).toBeNull();
  expect(report).toHaveBeenLastCalledWith(["channel"], "schema");

  expect(
    parseWsClientMessage(
      '{"type":"unsubscribe","channel":"example"}',
      report,
    ),
  ).toEqual({ type: "unsubscribe", channel: "example" });
  expect(report).toHaveBeenCalledTimes(2);
});

test("refuses frames that carry an own __proto__ key at any depth", () => {
  const report = mock();
  const frame = JSON.stringify({
    type: "subscribe",
    channel: "example",
    locale: "en-US",
    descriptor: {
      endpointPath: ["agent", "chat"],
      method: "GET",
      urlPathParams: {},
      requestData: { rootFolderId: "private" },
    },
  }).replace('"rootFolderId"', '"__proto__":["polluted"],"rootFolderId"');
  expect(frame).toContain('"__proto__"');
  expect(parseWsClientMessage(frame, report)).toBeNull();
  expect(report).toHaveBeenLastCalledWith(["__proto__"], "unsafe-key");
  expect(Object.prototype).not.toHaveProperty("0");
});
