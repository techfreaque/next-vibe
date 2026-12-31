import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RadioGroup, RadioGroupItem } from "./radio-group";

test("the plain radio shows a dot, never a check mark", () => {
  const radio = renderToStaticMarkup(
    <RadioGroup value="a">
      <RadioGroupItem value="a" />
    </RadioGroup>,
  );
  expect(radio).toContain("rounded-full bg-current");
  expect(radio).not.toContain("<svg");
});
