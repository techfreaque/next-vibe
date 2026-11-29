import { expect, it } from "bun:test";

import definitions from "./definition";

it("defaults an omitted timezone without filling missing chat identity fields", () => {
  const sample = definitions.POST.examples.requests.default;
  const { timezone, rootFolderId, threadId, ...input } = sample;
  const schema = definitions.POST.requestSchema;

  expect(schema.safeParse({ ...input, rootFolderId, threadId })).toMatchObject({
    success: true,
    data: { timezone: "UTC" },
  });
  expect(schema.safeParse(sample)).toMatchObject({
    success: true,
    data: { timezone },
  });
  expect(schema.safeParse(input).success).toBe(false);
});
