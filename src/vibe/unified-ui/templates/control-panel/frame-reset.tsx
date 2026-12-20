"use client";

import type { JSX, ReactNode } from "react";

import {
  ToolPageFrameContext,
  ToolPageNestedContext,
  useToolPageFrame,
  useToolPageNested,
} from "./context";

/** Nested endpoint pages render their own panels inline, never into the parent's frame. */
export function ToolPageFrameReset({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const parent = useToolPageFrame();
  const parentNested = useToolPageNested();
  return (
    <ToolPageNestedContext.Provider value={parent !== null || parentNested}>
      <ToolPageFrameContext.Provider value={null}>
        {children}
      </ToolPageFrameContext.Provider>
    </ToolPageNestedContext.Provider>
  );
}
