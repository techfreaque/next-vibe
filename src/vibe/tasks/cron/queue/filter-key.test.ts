import { describe, expect, it } from "bun:test";

import { CronTaskHiddenFilter, CronTaskPriority } from "../../enum";
import { queueFilterKey } from "./filter-key";

describe("cron queue response scope", () => {
  it("matches equivalent query inputs and their defaults", () => {
    expect(
      queueFilterKey({
        search: " ",
        offset: "0",
        limit: 200,
        hidden: CronTaskHiddenFilter.ALL,
        priority: [],
      }),
    ).toBe(queueFilterKey({}));
    expect(
      queueFilterKey({
        priority: [CronTaskPriority.LOW, CronTaskPriority.HIGH],
      }),
    ).toBe(
      queueFilterKey({
        priority: [CronTaskPriority.HIGH, CronTaskPriority.LOW],
      }),
    );
  });

  it("distinguishes pending filters from the previously rendered queue", () => {
    const rendered = queueFilterKey({ search: "audit" });
    expect(queueFilterKey({ search: "invoice" })).not.toBe(rendered);
    expect(queueFilterKey({ search: "audit", offset: "200" })).not.toBe(rendered);
    expect(
      queueFilterKey({ search: "audit", hidden: CronTaskHiddenFilter.VISIBLE }),
    ).not.toBe(rendered);
  });
});
