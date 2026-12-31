"use client";

import { type Context, createContext } from "react";

declare global {
  var __vibeAddressStateContext: Context<boolean> | undefined;
}

/** True where the open page owns the browser address (see `useAddressState`). */
export const AddressStateContext = (globalThis.__vibeAddressStateContext ??=
  createContext<boolean>(false));
