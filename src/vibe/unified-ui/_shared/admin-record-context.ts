"use client";

import type { EmptyBlockAction } from "next-vibe/ui/components/empty-block";
import { createContext } from "react";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import {
  UserPermissionRole,
  type UserPermissionRoleValue,
} from "../../identity/roles/enum";

/** The authenticated tools shell supplies navigation and localized recovery actions. */
export const AdminRecordContext = createContext<{
  browse: () => void;
  browseLabel: string;
  retryLabel: string;
  accessDeniedLabel: string;
  recordBack: (endpoint: CreateApiEndpointAny) => EmptyBlockAction | undefined;
  selectLabel: string;
  openLabel: string;
  loadingLabel: string;
} | null>(null);

export function isToolsAdminOperator(
  roles: readonly (typeof UserPermissionRoleValue)[],
): boolean {
  return (
    roles.includes(UserPermissionRole.ADMIN) ||
    roles.includes(UserPermissionRole.PARTNER_ADMIN)
  );
}

/** HTTP states where fetching the same authorized record again can succeed. */
export function canRetryRecordRead(status: number): boolean {
  return status >= 500 || status === 408 || status === 429;
}

/** Whether the user starts this read by submitting the form. */
export function isOnDemandRead(endpoint: CreateApiEndpointAny): boolean {
  const options = endpoint.options;
  return (
    options !== undefined &&
    "queryOptions" in options &&
    options.queryOptions?.enabled === false
  );
}
