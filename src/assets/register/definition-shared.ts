/**
 * Definition pieces shared by the register endpoints (low-value assets,
 * transfers, physical counts). Client-safe.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { z } from "zod";

export { assetRoles as registerRoles } from "../endpoint-fields";

export const registerErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

export const assetPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("../list/definition")).default.GET;
export const departmentPickerEndpoint =
  async (): Promise<CreateApiEndpointAny> =>
    (await import("@/hr/department/list/definition")).default.GET;
export const employeePickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/hr/employee/list/definition")).default.GET;
export const accountPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/chart-of-accounts/account/list/definition")).default.GET;

export const registerDateSchema = z.iso
  .date()
  .refine((date) => date >= "1900-01-01" && date < "9900-01-01");

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
export const EXAMPLE_ASSET_ID = "00000000-0000-4000-8000-000000000002";
export const EXAMPLE_COUNT_ID = "00000000-0000-4000-8000-000000000081";
export const EXAMPLE_LINE_ID = "00000000-0000-4000-8000-000000000082";
export const EXAMPLE_DEPARTMENT_ID = "00000000-0000-4000-8000-000000000083";
export const EXAMPLE_EMPLOYEE_ID = "00000000-0000-4000-8000-000000000084";
export const EXAMPLE_TRANSFER_ID = "00000000-0000-4000-8000-000000000085";
export const EXAMPLE_ACCOUNT_ID = "00000000-0000-4000-8000-000000000086";
export const EXAMPLE_ENTRY_ID = "00000000-0000-4000-8000-000000000087";
