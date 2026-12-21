import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Popover, PopoverContent, PopoverTrigger } from "./popover";

describe("PopoverContent id preservation", () => {
  it("preserves Radix contentId so trigger aria-controls matches the dialog id when id is omitted", () => {
    const html = renderToStaticMarkup(
      <Popover open>
        <PopoverTrigger asChild>
          <button type="button" data-testid="model-picker-trigger">
            Pick model
          </button>
        </PopoverTrigger>
        <PopoverContent noPortal>Options</PopoverContent>
      </Popover>,
    );
    const ariaControls = html.match(/aria-controls="([^"]+)"/)?.[1];
    const dialogId = html.match(/id="([^"]+)"[^>]*role="dialog"|role="dialog"[^>]*id="([^"]+)"/);
    const matchedDialogId = dialogId?.[1] ?? dialogId?.[2];
    expect(ariaControls).toBeTruthy();
    expect(matchedDialogId).toBe(ariaControls);
  });

  it("uses an explicit id when provided", () => {
    const html = renderToStaticMarkup(
      <Popover open>
        <PopoverTrigger asChild>
          <button type="button">Open</button>
        </PopoverTrigger>
        <PopoverContent noPortal id="custom-popover-id">
          Options
        </PopoverContent>
      </Popover>,
    );
    expect(html).toContain('id="custom-popover-id"');
  });
});
