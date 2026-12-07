"use client";

import { type Context, createContext } from "react";

import type { EndpointLogger } from "./types";

declare global {
  var __vibeLoggerContext: Context<EndpointLogger | null> | undefined;
}

// Keep the provider and consumers on the same context across Vite HMR.
export const LoggerContext = (globalThis.__vibeLoggerContext ??=
  createContext<EndpointLogger | null>(null));
