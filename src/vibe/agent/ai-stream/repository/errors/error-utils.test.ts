import { APICallError } from "ai";
import { describe, expect, it } from "bun:test";

import { upstreamDisconnectCode } from "./error-utils";

function responseError(statusCode: number, cause: Error): APICallError {
  return new APICallError({
    message: "Failed to process successful response",
    url: "https://provider.invalid/chat/completions",
    requestBodyValues: {},
    statusCode,
    cause,
  });
}

describe("upstreamDisconnectCode", () => {
  it("identifies a nested provider socket failure after HTTP 200", () => {
    const socket = Object.assign(new Error("other side closed"), {
      code: "UND_ERR_SOCKET",
    });
    const terminated = new TypeError("terminated", { cause: socket });

    expect(upstreamDisconnectCode(responseError(200, terminated))).toBe(
      "UND_ERR_SOCKET",
    );
    expect(upstreamDisconnectCode(responseError(503, terminated))).toBeNull();
  });

  it("keeps response schema errors and local application errors distinct", () => {
    expect(
      upstreamDisconnectCode(responseError(200, new SyntaxError("bad JSON"))),
    ).toBeNull();
    expect(
      upstreamDisconnectCode(
        Object.assign(new Error("local read failed"), { code: "ECONNRESET" }),
      ),
    ).toBeNull();
  });
});
