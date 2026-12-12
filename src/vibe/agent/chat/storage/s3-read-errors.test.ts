import { expect, mock, test } from "bun:test";
import * as s3 from "@aws-sdk/client-s3";
import type { EndpointLogger } from "next-vibe/logger/types";

const logError = mock<EndpointLogger["error"]>();
void mock.module("next-vibe/logger/server", () => ({
  createEndpointLogger: () => ({ error: logError }),
}));

const send =
  mock<
    (
      command: s3.HeadObjectCommand | s3.GetObjectCommand,
    ) => Promise<{ Body: { transformToString: () => Promise<string> } }>
  >();
class FixtureS3Client {
  send = send;
  middlewareStack = {
    add: (): void => undefined,
    remove: (): void => undefined,
  };
}
void mock.module("@aws-sdk/client-s3", () => ({
  ...s3,
  S3Client: FixtureS3Client,
}));
void mock.module("../../env", () => ({
  agentEnv: { CHAT_STORAGE_TYPE: "s3", S3_BUCKET: "fixture-bucket" },
}));

function serviceFailure(
  name: string,
  httpStatusCode: number,
): s3.S3ServiceException {
  return new s3.S3ServiceException({
    name,
    message: "private fixture detail",
    $fault: "client",
    $metadata: { httpStatusCode },
  });
}

test("S3 object reads log provider failures and leave missing keys quiet", async () => {
  const { S3StorageAdapter } = await import("./s3-adapter");
  const storage = new S3StorageAdapter();
  send.mockRejectedValueOnce(serviceFailure("404", 404));
  send.mockRejectedValueOnce(serviceFailure("NoSuchKey", 404));
  expect(await storage.getFileSize("thread-1", "missing.png")).toBeNull();
  expect(await storage.readFileContent("thread-1", "missing.png")).toBeNull();
  expect(logError).not.toHaveBeenCalled();

  send.mockRejectedValueOnce(serviceFailure("403", 403));
  send.mockRejectedValueOnce(serviceFailure("AccessDenied", 403));
  send.mockResolvedValueOnce({
    Body: {
      transformToString: () => Promise.resolve('{"filename":"denied.png"}'),
    },
  });
  send.mockRejectedValueOnce(serviceFailure("AccessDenied", 403));
  send.mockRejectedValueOnce(serviceFailure("NoSuchBucket", 404));
  expect(await storage.getFileSize("thread-1", "denied.png")).toBeNull();
  expect(await storage.readFileContent("thread-1", "denied.png")).toBeNull();
  expect(await storage.readFileBytes("file-1", "thread-1")).toBeNull();
  expect(
    await storage.readFileContent("thread-1", "unavailable-bucket.png"),
  ).toBeNull();
  expect(logError.mock.calls).toEqual([
    [
      "Chat storage read failed",
      { operation: "s3-head-object", errorCode: "HTTP_403" },
    ],
    [
      "Chat storage read failed",
      { operation: "s3-get-object", errorCode: "AccessDenied" },
    ],
    [
      "Chat storage read failed",
      { operation: "s3-get-object-bytes", errorCode: "AccessDenied" },
    ],
    [
      "Chat storage read failed",
      { operation: "s3-get-object", errorCode: "NoSuchBucket" },
    ],
  ]);
});
