import { expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { renderToStaticMarkup } from "react-dom/server";

import { CompactingMessage } from "./compacting-message";

// T-229: a title group with a zero flex basis never makes the header row wrap,
// so on a phone the title shrank to one character per line instead.
it("lets the header figures wrap below the title on narrow screens", () => {
  const html = renderToStaticMarkup(
    <CompactingMessage
      content="Summary"
      isStreaming={false}
      compactedMessageCount={128}
      completionTokens={12_840}
      creditCost={12.5}
      locale={defaultLocale}
    />,
  );
  const [row, titleGroup] = [...html.matchAll(/class="(flex [^"]*)"/g)].map(
    (match) => match[1]?.split(" "),
  );
  expect(row).toContain("flex-wrap");
  expect(titleGroup).toContain("min-w-0");
  expect(titleGroup).not.toContain("flex-1");
});
