import { describe, expect, it } from "vitest";

import { unshownNames } from "./unshown-values";

describe("the values a form does not show", () => {
  it("are the ones without a field of their own or inside", () => {
    expect(
      unshownNames(
        { ticketId: "T-1", assignee: "b", clear: null, period: { from: 1 } },
        ["ticketId", "period.from"],
      ),
    ).toEqual(["assignee", "clear"]);
  });
});
