import { expect, test } from "bun:test";

import { processTranslationValue } from "./shared-translation-utils";

test("interpolates literal placeholders and preserves raw replacement values", () => {
  expect(
    processTranslationValue(
      "{{a.b}} {{axb}} {{a.b}} {{count}} {{missing}}",
      "example",
      { "a.b": "$& $1 $HOME", count: 2 },
    ),
  ).toBe("$& $1 $HOME {{axb}} $& $1 $HOME 2 {{missing}}");
});
