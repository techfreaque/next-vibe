"use client";

import { type Context, createContext } from "react";

declare global {
  var __vibeAddressStateContext: Context<boolean | undefined> | undefined;
}

/**
 * True where the open page owns the browser address (see `useAddressState`),
 * false where something inside a page must leave it alone, such as a dialog.
 */
export const AddressStateContext = (globalThis.__vibeAddressStateContext ??=
  createContext<boolean | undefined>(undefined));
