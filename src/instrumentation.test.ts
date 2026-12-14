import { afterEach, expect, it, mock } from "bun:test";

const errorMock = mock();
const infoMock = mock();

void mock.module("@/vibe/logger/server", () => ({
  createEndpointLogger: () => ({
    error: errorMock,
    info: infoMock,
    warn: mock(),
    debug: mock(),
  }),
}));

afterEach(() => {
  errorMock.mockClear();
  infoMock.mockClear();
});

it("logs client pipe disconnects as info instead of route errors", async () => {
  const prevRuntime = process.env["NEXT_RUNTIME"];
  process.env["NEXT_RUNTIME"] = "nodejs";
  try {
    const { onRequestError } = await import("./instrumentation");
    const aborted = Object.assign(new Error("aborted"), { code: "ECONNRESET" });
    const pipeError = new Error("failed to pipe response", { cause: aborted });

    await onRequestError(
      pipeError,
      {
        path: "/api/en-GLOBAL/vibe/agent/chat/threads/files/t/f.png",
        method: "GET",
        headers: {},
      },
      {
        routerKind: "App Router",
        routePath: "/api/[locale]/vibe/agent/chat/threads/files/[threadId]/[filename]",
        routeType: "route",
        revalidateReason: undefined,
      },
    );

    expect(errorMock).not.toHaveBeenCalled();
    expect(infoMock).toHaveBeenCalledTimes(1);
    expect(infoMock.mock.calls[0]?.[0]).toBe(
      "[Next] Client disconnected while piping route response",
    );
  } finally {
    process.env["NEXT_RUNTIME"] = prevRuntime;
  }
});

it("keeps non-disconnect route exceptions at error level", async () => {
  const prevRuntime = process.env["NEXT_RUNTIME"];
  process.env["NEXT_RUNTIME"] = "nodejs";
  try {
    const { onRequestError } = await import("./instrumentation");
    const boom = new Error("failed to load route module");

    await onRequestError(
      boom,
      {
        path: "/api/en-GLOBAL/example",
        method: "POST",
        headers: {},
      },
      {
        routerKind: "App Router",
        routePath: "/api/[locale]/example",
        routeType: "route",
        revalidateReason: undefined,
      },
    );

    expect(infoMock).not.toHaveBeenCalled();
    expect(errorMock).toHaveBeenCalledTimes(1);
    expect(errorMock.mock.calls[0]?.[0]).toBe(
      "API Error: Next route threw outside endpoint handling",
    );
  } finally {
    process.env["NEXT_RUNTIME"] = prevRuntime;
  }
});
