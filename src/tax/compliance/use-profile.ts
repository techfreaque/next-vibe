"use client";

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";

import { type CountryProfile, getCountryProfile } from "./profiles";

/**
 * Country rules of a company on screen: the given one, the one the tool was
 * opened for, or the active one. Undefined while no company is known.
 */
export function useCompanyProfile(
  companyId?: string,
): { companyId: string; profile: CountryProfile } | undefined {
  const workspace = useWorkspaceCompany();
  const toolCompanyId = useToolCompanyId();
  const chosen = companyId ?? toolCompanyId;
  const company = chosen
    ? workspace?.companies.find(({ id }) => id === chosen)
    : workspace?.active;
  return (
    company && {
      companyId: company.id,
      profile: getCountryProfile(company.country),
    }
  );
}
