"use client";

import { type Context, createContext } from "react";

import type { PublicCapGetResponseOutput } from "@/credits/public-cap/definition";

interface PlansPageOptions {
  returnNotice: boolean;
  /** Admins only: the free pool as the page loader read it. */
  publicCap: PublicCapGetResponseOutput | null;
}

declare global {
  var __vibePlansPageContext: Context<PlansPageOptions | null> | undefined;
}

export const PlansPageContext = (globalThis.__vibePlansPageContext ??=
  createContext<PlansPageOptions | null>(null));
