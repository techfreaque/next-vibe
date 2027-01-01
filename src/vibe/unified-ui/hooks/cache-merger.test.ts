import { expect, it } from "bun:test";

import { applyPartialToCache } from "./cache-merger";

const cached = {
  messages: [
    {
      id: "a",
      metadata: {
        keep: 1,
        toolCall: { args: { paths: ["x"], limit: 3 }, rawArgs: { limit: 3 } },
      },
    },
    { id: "b", metadata: {} },
  ],
};
const ran = { args: { paths: [] } };
const event = { messages: [{ id: "a", metadata: { toolCall: ran } }] };

it("replaces a part the event declares as complete", () => {
  expect(applyPartialToCache(cached, event, false, ["toolCall"])).toEqual({
    messages: [
      { id: "a", metadata: { keep: 1, toolCall: ran } },
      { id: "b", metadata: {} },
    ],
  });
});

it("keeps merging every other part", () => {
  expect(
    applyPartialToCache(cached, {
      messages: [{ id: "a", metadata: { toolCall: { args: { limit: 4 } } } }],
    }),
  ).toMatchObject({
    messages: [
      {
        metadata: {
          toolCall: { args: { paths: ["x"], limit: 4 }, rawArgs: { limit: 3 } },
        },
      },
      {},
    ],
  });
});
