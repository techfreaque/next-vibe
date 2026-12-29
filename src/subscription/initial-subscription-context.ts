"use client";

import { type Context, createContext } from "react";

import type { SubscriptionGetResponseOutput } from "./definition";

declare global {
  var __vibeInitialSubscriptionContext:
    | Context<SubscriptionGetResponseOutput | null>
    | undefined;
}

/** The plan as the page loader read it, so it stands in the first HTML. */
export const InitialSubscriptionContext =
  (globalThis.__vibeInitialSubscriptionContext ??=
    createContext<SubscriptionGetResponseOutput | null>(null));
