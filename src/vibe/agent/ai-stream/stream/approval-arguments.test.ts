import { expect, it } from "bun:test";

import definitions from "./definition";

it("keeps the type of every argument the user approves", () => {
  const updatedArgs = {
    path: "/documents/plan.md",
    pinned: true,
    recursive: false,
    limit: 3,
    note: null,
    size: "12",
  };
  const parsed = definitions.POST.requestSchema.safeParse({
    ...definitions.POST.examples.requests.default,
    toolConfirmations: [
      { messageId: crypto.randomUUID(), confirmed: true, updatedArgs },
    ],
  });
  expect(
    parsed.success && parsed.data.toolConfirmations?.[0]?.updatedArgs,
  ).toEqual(updatedArgs);
});
