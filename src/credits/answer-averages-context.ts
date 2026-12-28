"use client";

import { type Context, createContext } from "react";

import type { AnswerAverages } from "./answer-averages";

declare global {
  // eslint-disable-next-line no-var
  var __vibeAnswerAveragesContext: Context<AnswerAverages | null> | undefined;
}

/** From the page loader; null when the averages could not be read. */
export const AnswerAveragesContext = (globalThis.__vibeAnswerAveragesContext ??=
  createContext<AnswerAverages | null>(null));
