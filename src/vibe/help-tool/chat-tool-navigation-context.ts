"use client";

import { type Context, createContext } from "react";

declare global {
  var __vibeChatToolNavigationContext: Context<boolean> | undefined;
}

// The dialog and its lazy widget share their context across Fast Refresh.
export const ChatToolNavigationContext =
  (globalThis.__vibeChatToolNavigationContext ??= createContext(false));
