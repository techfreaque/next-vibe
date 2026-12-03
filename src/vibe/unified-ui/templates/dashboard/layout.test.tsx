import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { DashboardLayout } from "./layout";

test("the dashboard reads in answer, scope, measures and evidence order", () => {
  const page = renderToStaticMarkup(
    <DashboardLayout
      title="Collections"
      answer="Collected USD 100"
      scope="December 1 to 3, UTC"
      measures={<span>Gross collections</span>}
    >
      <span>Recorded transactions</span>
    </DashboardLayout>,
  );
  expect(page).toContain("<h1");
  const order = [
    "Collections",
    "Collected USD 100",
    "December 1 to 3, UTC",
    "Gross collections",
    "Recorded transactions",
  ].map((text) => page.indexOf(text));
  expect(order.every((index) => index >= 0)).toBe(true);
  expect(order).toEqual(order.toSorted((a, b) => a - b));
});

test("a missing answer never renders as a zero measurement", () => {
  const page = renderToStaticMarkup(<DashboardLayout title="Subscriptions" scope="Your account" />);
  expect(page).toContain("Your account");
  expect(page).not.toContain("Collected");
});
