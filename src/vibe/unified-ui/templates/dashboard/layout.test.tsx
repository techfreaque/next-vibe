import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  DashboardBridgeList,
  DashboardPaceCard,
  DashboardSignalGrid,
} from "./blocks";
import { DashboardLayout } from "./layout";

test("the dashboard reads in answer, scope, measures, why, attention and evidence order", () => {
  const title = "Collections";
  const answer = "Collected USD 100";
  const scope = "December 1 to 3, UTC";
  const pace = "Today so far";
  const measures = "Gross collections";
  const why = "Why it changed";
  const attention = "Needs you here";
  const evidence = "Recorded transactions";
  const page = renderToStaticMarkup(
    <DashboardLayout
      title={title}
      answer={answer}
      scope={scope}
      pace={<DashboardPaceCard label={pace} headline="$25.00" />}
      measures={<span>{measures}</span>}
      why={<span>{why}</span>}
      attention={<span>{attention}</span>}
    >
      <span>{evidence}</span>
    </DashboardLayout>,
  );
  expect(page).toContain("<h1");
  const order = [
    title,
    answer,
    scope,
    pace,
    measures,
    why,
    attention,
    evidence,
  ].map((text) => page.indexOf(text));
  expect(order.every((index) => index >= 0)).toBe(true);
  expect(order).toEqual(order.toSorted((a, b) => a - b));
});

test("a missing answer never renders as a zero measurement", () => {
  const scope = "Your account";
  const page = renderToStaticMarkup(
    <DashboardLayout title="Subscriptions" scope={scope} />,
  );
  expect(page).toContain(scope);
  expect(page).not.toContain("Collected");
});

test("bridge list and signal grid render deterministic steps and explicit zero states", () => {
  const bridge = renderToStaticMarkup(
    <DashboardBridgeList
      steps={[
        {
          id: "prior",
          label: "Prior 7 days",
          valueLabel: "268",
          start: 0,
          end: 268,
          kind: "base",
        },
        {
          id: "traffic",
          label: "More visitors",
          valueLabel: "+287",
          start: 268,
          end: 555,
          kind: "positive",
        },
        {
          id: "conversion",
          label: "Lower rate",
          valueLabel: "-143",
          start: 555,
          end: 412,
          kind: "negative",
        },
        {
          id: "current",
          label: "Last 7 days",
          valueLabel: "412",
          start: 0,
          end: 412,
          kind: "total",
        },
      ]}
    />,
  );
  expect(bridge).toContain("+287");
  expect(bridge).toContain("-143");
  expect(bridge).toContain("412");

  const emptySignals = renderToStaticMarkup(
    <DashboardSignalGrid
      title="What to do"
      signals={[]}
      emptyTitle="No action signals triggered (5 rules checked)"
    />,
  );
  expect(emptySignals).toContain(
    "No action signals triggered (5 rules checked)",
  );
});
