"use client";

import {
  type Context,
  createContext,
  createElement,
  type JSX,
  type ReactNode,
} from "react";

import type { AnswerAverages } from "./answer-averages";

declare global {
  // eslint-disable-next-line no-var
  var __vibeAnswerAveragesContext: Context<AnswerAverages | null> | undefined;
}

/** From the page loader; null when the averages could not be read. */
export const AnswerAveragesContext = (globalThis.__vibeAnswerAveragesContext ??=
  createContext<AnswerAverages | null>(null));

export function AnswerAveragesProvider({
  value,
  children,
}: {
  value: AnswerAverages | null;
  children: ReactNode;
}): JSX.Element {
  return createElement(AnswerAveragesContext.Provider, { value }, children);
}
