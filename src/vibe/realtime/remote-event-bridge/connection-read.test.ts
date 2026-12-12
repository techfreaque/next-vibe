import { expect, mock, test } from "bun:test";

import type { EndpointLogger } from "../../logger/types";

const error = mock<EndpointLogger["error"]>();
const read = mock((): Promise<never[]> => Promise.resolve([]));
void mock.module("../../logger/server", () => ({
  createEndpointLogger: () => ({ error }),
}));
void mock.module("../../remote-connection/repository", () => ({
  RemoteConnectionRepository: {
    getLocalInstanceId: () => Promise.resolve("self"),
  },
}));
void mock.module("../../database", () => ({
  db: { select: () => ({ from: () => ({ where: read }) }) },
}));

test("an empty connection list is cached but a failed lookup falls back to per-event resolution", async () => {
  const { RemoteEventBridgeRepository } = await import("./repository");
  const empty =
    await RemoteEventBridgeRepository.resolveRemoteEventContext(
      "local-fixture",
    );
  expect(empty?.connections).toEqual([]);
  expect(error).not.toHaveBeenCalled();

  const cause = Object.assign(
    new Error("private query must stay out of logs"),
    { code: "08006" },
  );
  read.mockRejectedValueOnce(cause);
  expect(
    await RemoteEventBridgeRepository.resolveRemoteEventContext(
      "local-fixture",
    ),
  ).toBeUndefined();
  expect(error).toHaveBeenCalledTimes(1);
  expect(error.mock.calls[0]?.[0]).toBe(
    "[RemoteEventBridge] Could not load active connections for the stream",
  );
  expect(error.mock.calls[0]?.[1]).toMatchObject({ databaseCode: "08006" });
  expect(JSON.stringify(error.mock.calls)).not.toContain(cause.message);
});
