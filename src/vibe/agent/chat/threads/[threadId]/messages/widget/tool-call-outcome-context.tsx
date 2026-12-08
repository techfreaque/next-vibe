"use client";

import { createContext, useContext } from "react";

/**
 * Failure of the tool call whose card is rendering, for widgets embedded in
 * that card. A failed call renders its endpoint widget with the call's args
 * and no response, so without this the widget cannot tell "still running"
 * from "the tool already refused these args" and re-fetches what the tool
 * reported missing (prod 12-08: an ai-run card looked up the skill the run
 * had just answered "not found" for, once per render).
 *
 * null outside a tool-call card or while the call has not failed.
 */
export const ToolCallErrorKeyContext = createContext<string | null>(null);

export function useToolCallErrorKey(): string | null {
  return useContext(ToolCallErrorKeyContext);
}
