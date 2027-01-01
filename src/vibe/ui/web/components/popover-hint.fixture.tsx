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

/** A picker row with its price inside, and a link around another price. */
function PricedRow(): React.JSX.Element {
  const [chosen, setChosen] = useState(0);
  return (
    <>
      <button
        type="button"
        data-testid="row"
        style={{ display: "block", width: "100%", padding: 12 }}
        onClick={() => setChosen((times) => times + 1)}
      >
        Kimi K3{" "}
        <Popover hint openDelay={250}>
          <PopoverTrigger asChild>
            <span data-testid="row-price">50 credits</span>
          </PopoverTrigger>
          <PopoverContent style={{ background: "white" }}>
            <div data-testid="row-box">Output 2,350</div>
          </PopoverContent>
        </Popover>
      </button>
      <output data-testid="chosen">{chosen}</output>
      <a href="#model">
        <Popover hint openDelay={250}>
          <PopoverTrigger asChild>
            <span data-testid="link-price">40 credits</span>
          </PopoverTrigger>
          <PopoverContent style={{ background: "white" }}>
            <div data-testid="link-box">Input 90</div>
          </PopoverContent>
        </Popover>
      </a>
    </>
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
        <PricedRow />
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
