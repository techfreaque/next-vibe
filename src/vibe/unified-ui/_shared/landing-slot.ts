"use client";

import type { SlotTarget } from "next-vibe/ui/components/slot-portal";
import { type Context, createContext } from "react";

declare global {
  var __vibeLandingSlotContext: Context<SlotTarget | null> | undefined;
}

/**
 * On phones a start page keeps its links within reach: an overview renders its
 * longer lists into this place below them. Null: render them where they are.
 */
export const LandingSlotContext: Context<SlotTarget | null> =
  (globalThis.__vibeLandingSlotContext ??= createContext<SlotTarget | null>(
    null,
  ));
