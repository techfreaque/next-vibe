import { expect, it, spyOn } from "bun:test";
import type { ModelMessage } from "ai";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  addressOrigin,
  countDeadAddress,
  inheritCallMessages,
  rememberCallMessages,
} from "./address-origin";

const call = (
  toolCallId: string,
  toolName: string,
  input: Record<string, string | Record<string, string>>,
  output: string,
): ModelMessage[] => [
  {
    role: "assistant",
    content: [{ type: "tool-call", toolCallId, toolName, input }],
  },
  {
    role: "tool",
    content: [
      {
        type: "tool-result",
        toolCallId,
        toolName,
        output: { type: "text", value: output },
      },
    ],
  },
];

const conversation: ModelMessage[] = [
  { role: "system", content: "Help is at https://help.example.test/start" },
  { role: "user", content: "Read www.Shop.example.test/Offers/ for me" },
  ...call(
    "s",
    "execute-tool",
    { toolName: "web-search", input: { query: "news" } },
    "https://news.example.test/a?id=1 and https://news.example.test/a/b",
  ),
  ...call(
    "p",
    "fetch-url",
    { url: "https://news.example.test/a?id=1" },
    "[next](https://blog.example.test/next#part)",
  ),
  ...call(
    "f",
    "fetch-url",
    { url: "https://made.example.test/up" },
    "https://made.example.test/up not found",
  ),
  { role: "assistant", content: "See https://said.example.test/x." },
];

it.each([
  ["https://shop.example.test/offers", "user", undefined],
  ["https://news.example.test/a?id=1", "search-result", undefined],
  ["https://blog.example.test/next", "read-page", undefined],
  ["https://said.example.test/x", "earlier-answer", undefined],
  ["https://help.example.test/start/", "instructions", undefined],
  // One part differs: the host is known, the address is not.
  ["https://news.example.test/a", "nowhere", "search-result"],
  ["https://shop.example.test/offers/2", "nowhere", "user"],
  // Its own failed try is no source.
  ["https://made.example.test/up", "nowhere", "nowhere"],
  ["https://example.test/", "nowhere", "nowhere"],
] as const)("%s comes from: %s", (address, origin, host) => {
  const context = rootlessToolExecutionContext();
  const child = rootlessToolExecutionContext();
  rememberCallMessages(context, conversation);
  inheritCallMessages(context, child);
  expect(addressOrigin(address, child)).toEqual({
    addressOrigin: origin,
    ...(host && { hostOrigin: host }),
  });
});

it("counts a dead address by its source and records no address", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const context = rootlessToolExecutionContext();
  const address = "https://made.example.test/secret-path";
  expect(addressOrigin(address, context)).toEqual({ addressOrigin: "unknown" });
  rememberCallMessages(context, conversation);
  countDeadAddress(
    addressOrigin(address, context),
    { targetHost: "made.example.test", statusCode: 404 },
    logger,
  );
  expect(info.mock.calls).toHaveLength(1);
  expect(info.mock.calls[0]?.[0]).toBe(
    OperationalOutcome.FETCH_DEAD_ADDRESS_INVENTED,
  );
  expect(JSON.stringify(info.mock.calls)).not.toContain("secret-path");
});
