"use client";

import { createContext, useContext } from "react";

import type { UiEndpointRef } from "../../../core/definition/ui-binding";

export const ActionPageContext = createContext(false);

export function useActionPage(): boolean {
  return useContext(ActionPageContext);
}

export const ActionPreviewContext = createContext<{
  action: UiEndpointRef;
  title: string;
} | null>(null);
