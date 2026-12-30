"use client";

import { type Context, createContext, useContext } from "react";

import { CompanyMemberRole } from "../enum";
import type { WorkspaceCompany } from "./workspace-company";

interface WorkspaceCompanyState {
  companies: readonly WorkspaceCompany[];
  active?: WorkspaceCompany;
  select: (companyId: string) => void;
  register: (company: WorkspaceCompany, activate?: boolean) => void;
}

declare global {
  var __vibeWorkspaceCompanyContext:
    | Context<WorkspaceCompanyState | null>
    | undefined;
  var __vibeToolCompanyContext: Context<string | undefined> | undefined;
}

export const WorkspaceCompanyContext =
  (globalThis.__vibeWorkspaceCompanyContext ??=
    createContext<WorkspaceCompanyState | null>(null));

export const ToolCompanyContext = (globalThis.__vibeToolCompanyContext ??=
  createContext<string | undefined>(undefined));

export function useWorkspaceCompany(): WorkspaceCompanyState | null {
  return useContext(WorkspaceCompanyContext);
}

export function useToolCompanyId(): string | undefined {
  return useContext(ToolCompanyContext);
}

export function useBooksReadOnly(companyId?: string | null): boolean {
  const workspace = useWorkspaceCompany();
  const membership = companyId
    ? workspace?.companies.find(({ id }) => id === companyId)
    : workspace?.active;
  return membership?.role === CompanyMemberRole.BOOKS_VIEWER;
}
