import { expect, it } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import { leaveAfterHiddenClose } from "./teardown-close.test-helpers";

it("counts a hidden page's connection the browser ended 3 ms before pagehide as closed on unload (prod VU0sKgSl7Ak0Lh7s)", async () => {
  const { errors, infos } = await leaveAfterHiddenClose(3);
  expect(errors).toEqual([]);
  expect(infos).toContain(OperationalOutcome.WS_CLOSED_ON_UNLOAD);
});
