import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RecordStatusbar } from "./statusbar";

const options = [
  { value: "DRAFT", label: "Draft" },
  { value: "SENT", label: "Sent" },
  { value: "PAID", label: "Paid" },
];

function buttons(markup: string): string[] {
  return [...markup.matchAll(/<button[^>]*title="([^"]*)"/gu)].flatMap(
    ([, title]) => (title ? [title] : []),
  );
}

test("only stages the record can reach now are clickable", () => {
  const markup = renderToStaticMarkup(
    <RecordStatusbar
      locale="en-GLOBAL"
      options={options}
      value="DRAFT"
      onSelect={() => undefined}
      canSelect={(value) => value === "SENT"}
    />,
  );
  expect(buttons(markup)).toEqual(["Set status to Sent"]);
  expect(markup).toContain('aria-current="step"');
});

test("without canSelect every other stage is clickable, without onSelect none", () => {
  const all = renderToStaticMarkup(
    <RecordStatusbar
      locale="en-GLOBAL"
      options={options}
      value="SENT"
      onSelect={() => undefined}
    />,
  );
  expect(buttons(all)).toEqual(["Set status to Draft", "Set status to Paid"]);
  const none = renderToStaticMarkup(
    <RecordStatusbar locale="en-GLOBAL" options={options} value="SENT" />,
  );
  expect(buttons(none)).toEqual([]);
});
