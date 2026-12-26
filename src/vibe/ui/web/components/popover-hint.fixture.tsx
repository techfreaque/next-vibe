/* eslint-disable i18n/no-literal-string -- test page, no visitor sees it */
/**
 * Page for popover-hint.browser.test.ts: a chat-shaped layout with info boxes
 * in a scroll area and a composer below it. Bundled by the test, never by the
 * app.
 */

import { useState } from "react";
import { createRoot } from "react-dom/client";

import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./tooltip";

const FILLER = "Plain reply text that fills the phone screen. ".repeat(120);

function PinnedTooltip(): React.JSX.Element {
  const [pinned, setPinned] = useState(false);
  return (
    <TooltipProvider>
      <Tooltip open={pinned}>
        <TooltipTrigger asChild>
          <button
            type="button"
            data-testid="tooltip-trigger"
            onClick={() => setPinned((open) => !open)}
          >
            Info
          </button>
        </TooltipTrigger>
        <TooltipContent onTouchDismiss={() => setPinned(false)}>
          <div data-testid="tooltip-box">Field help</div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function Page(): React.JSX.Element {
  return (
    <>
      <div
        data-testid="scroller"
        style={{ height: "calc(100vh - 160px)", overflowY: "auto" }}
      >
        <p>{FILLER}</p>
        <p style={{ textAlign: "right", margin: 0 }}>
          <PinnedTooltip />{" "}
          <Popover hint>
            <PopoverTrigger asChild>
              <span data-testid="trigger">368K Tokens</span>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="end"
              style={{ background: "white" }}
            >
              <div data-testid="box" style={{ width: 200, height: 110 }}>
                Input 338,466
              </div>
            </PopoverContent>
          </Popover>
        </p>
        <p data-testid="outside">{FILLER}</p>
      </div>
      <div style={{ height: 160, position: "relative", background: "#ddd" }}>
        <textarea data-testid="composer" />
        <button type="button">Send</button>
      </div>
    </>
  );
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(<Page />);
}
