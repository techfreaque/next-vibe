"use client";

import { createContext } from "react";

export const InvoiceDraftLayoutContext = createContext<"embedded" | undefined>(
  undefined,
);
