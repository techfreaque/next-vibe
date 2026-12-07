"use client";

import { createContext, useContext } from "react";

export const RecordPageContext = createContext(false);

export function useRecordPage(): boolean {
  return useContext(RecordPageContext);
}
