"use client";

import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { setCookie } from "next-vibe/ui/lib/cookies";
import { type JSX, type ReactNode, useState } from "react";

import {
  resolveWorkspaceCompany,
  type WorkspaceCompany,
  workspaceCompanyCookieName,
} from "./workspace-company";

import { WorkspaceCompanyContext } from "./workspace-company-context";

export function WorkspaceCompanyProvider({
  companies,
  initialCompanyId,
  userId,
  children,
}: {
  companies: readonly WorkspaceCompany[] | null;
  initialCompanyId?: string;
  userId?: string;
  children: ReactNode;
}): JSX.Element {
  const [preferredId, setPreferredId] = useState(
    () => resolveWorkspaceCompany(companies ?? [], initialCompanyId)?.id,
  );
  const [registered, setRegistered] = useState<WorkspaceCompany[]>([]);
  const available = companies
    ? [
        ...companies,
        ...registered.filter(
          (company) => !companies.some(({ id }) => id === company.id),
        ),
      ]
    : null;
  const logger = useLogger();

  const value =
    available && userId
      ? {
          companies: available,
          active: resolveWorkspaceCompany(available, preferredId),
          register: (company: WorkspaceCompany): void => {
            setRegistered((previous) => [
              ...previous.filter(({ id }) => id !== company.id),
              company,
            ]);
          },
          select: (companyId: string): void => {
            if (available.some(({ id }) => id === companyId)) {
              setPreferredId(companyId);
              void setCookie(
                workspaceCompanyCookieName(userId),
                companyId,
                logger,
              );
            }
          },
        }
      : null;

  return (
    <WorkspaceCompanyContext.Provider value={value}>
      {children}
    </WorkspaceCompanyContext.Provider>
  );
}
