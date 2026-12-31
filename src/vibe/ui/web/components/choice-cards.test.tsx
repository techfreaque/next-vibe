import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ChoiceCards, ChoiceRow } from "./choice-cards";
import { RadioGroup } from "./radio-group";

const day = { value: "day", title: "Day" };
const week = { value: "week", title: "Week", hint: "Monday to Sunday" };

function html(options: Parameters<typeof ChoiceCards>[0]["options"]): string {
  return renderToStaticMarkup(
    <ChoiceCards
      id="window"
      label="Which limit?"
      value="day"
      options={options}
      onChange={() => undefined}
    />,
  );
}

test("a chosen card is a checked radio without any mark", () => {
  const cards = html([day, week]);
  expect(cards.match(/role="radio"/g)).toHaveLength(2);
  expect(cards.match(/aria-checked="true"/g)).toHaveLength(1);
  expect(cards).toContain('aria-labelledby="window-label"');
  expect(cards).not.toContain("<svg");
  expect(cards).not.toContain("rounded-full");
});

test("a card names its hint only when there is one", () => {
  const cards = html([day, week]);
  expect(cards).toContain('aria-describedby="window-week-hint"');
  expect(cards).not.toContain("window-day-hint");
});

test("a disabled card says why", () => {
  const cards = html([
    day,
    { ...week, disabled: true, disabledReason: "Needs a plan" },
  ]);
  expect(cards).toContain("Needs a plan");
  expect(cards).not.toContain("Monday to Sunday");
});

test("a single option is text, not a choice", () => {
  const text = html([day]);
  expect(text).toContain("Day");
  expect(text).not.toContain('role="radio"');
});

test("a row with its own content is a radio without any mark", () => {
  const rows = renderToStaticMarkup(
    <RadioGroup value="plus">
      <ChoiceRow value="starter">Starter $8</ChoiceRow>
      <ChoiceRow value="plus">Plus $20</ChoiceRow>
    </RadioGroup>,
  );
  expect(rows.match(/role="radio"/g)).toHaveLength(2);
  expect(rows).toMatch(/aria-checked="true"[^>]*>Plus/);
  expect(rows).not.toContain("<svg");
  expect(rows).not.toContain("rounded-full");
});
