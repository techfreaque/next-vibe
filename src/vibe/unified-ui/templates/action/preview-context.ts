"use client";

import { type Context, createContext, useContext } from "react";

import type { UiEndpointRef } from "../../../core/definition/ui-binding";

type ActionPreviewValue = {
  action: UiEndpointRef;
  title: string;
} | null;

declare global {
  var __vibeActionPageContext: Context<boolean> | undefined;
  var __vibeActionPreviewContext: Context<ActionPreviewValue> | undefined;
}

// The renderer and lazy widgets can load separate evaluations of the module.
export const ActionPageContext = (globalThis.__vibeActionPageContext ??=
  createContext(false));

export function useActionPage(): boolean {
  return useContext(ActionPageContext);
}

export const ActionPreviewContext = (globalThis.__vibeActionPreviewContext ??=
  createContext<ActionPreviewValue>(null));
