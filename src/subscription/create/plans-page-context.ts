"use client";

import { type Context, createContext } from "react";

import type { PublicCapGetResponseOutput } from "@/credits/public-cap/definition";

interface PlansPageOptions {
  returnNotice: boolean;
  /** Credits this account used in the last 30 days; null when not known. */
  usedLast30Days: number | null;
  /** Admins only: the free pool as the page loader read it. */
  publicCap: PublicCapGetResponseOutput | null;
}

declare global {
  var __vibePlansPageContext: Context<PlansPageOptions | null> | undefined;
}

export const PlansPageContext = (globalThis.__vibePlansPageContext ??=
  createContext<PlansPageOptions | null>(null));
