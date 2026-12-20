import { expect, it } from "bun:test";

import { leaveAfterHiddenClose } from "./teardown-close.test-helpers";

it("keeps a native socket close recorded even when the page leaves 3 ms later", async () => {
  const { errors } = await leaveAfterHiddenClose(3);
  expect(errors).toEqual([
    "[WS Client] Connection was still down when the page left",
  ]);
});
