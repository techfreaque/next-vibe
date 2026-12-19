import { expect, it } from "bun:test";

import { leaveAfterHiddenClose } from "./teardown-close.test-helpers";

it("keeps a hidden close that came well before the page left as the error", async () => {
  const { errors } = await leaveAfterHiddenClose(1_500);
  expect(errors).toEqual([
    "[WS Client] Connection was still down when the page left",
  ]);
});
