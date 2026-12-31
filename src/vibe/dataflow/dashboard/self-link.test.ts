import { expect, it } from "vitest";

import type { SenseBlock, SensePeriod } from "./schema";
import { withoutLinkToItself } from "./self-link";

type Link = Parameters<typeof shownLink>[0];

function shownLink(
  link: {
    tool: string;
    data?: Record<string, string | Record<string, string>>;
  },
  period?: SensePeriod,
): string | undefined {
  const block: SenseBlock = {
    id: "cash",
    source: { tool: "cash-figures", figure: "cash" },
    display: "tile",
    width: 3,
    period,
  };
  const outcome = withoutLinkToItself(
    {
      result: {
        kind: "scalar",
        current: { value: 1, state: "ready" },
        baseline: null,
        link,
      },
    },
    block,
    "cash-flow",
    { companyId: "a", status: "open" },
  );
  return outcome?.result?.link?.tool;
}

const same: Link = {
  tool: "cash-flow",
  data: {
    companyId: "a",
    asOfDate: "2026-12-31",
    range: { from: "2026-12-01T00:00:00.000Z", to: "2026-12-31" },
  },
};

it("drops a link that opens the page it stands on", () => {
  expect(shownLink(same)).toBeUndefined();
  expect(shownLink({ tool: "cash-flow" })).toBeUndefined();
  expect(
    shownLink({ tool: "cash-flow", data: { status: "open" } }),
  ).toBeUndefined();
});

it("keeps a link that leads somewhere", () => {
  expect(shownLink({ ...same, tool: "journal" })).toBe("journal");
  expect(shownLink({ tool: "cash-flow", data: { status: "overdue" } })).toBe(
    "cash-flow",
  );
  expect(shownLink({ tool: "cash-flow", data: { companyId: "b" } })).toBe(
    "cash-flow",
  );
  expect(shownLink(same, "last-month")).toBe("cash-flow");
});
