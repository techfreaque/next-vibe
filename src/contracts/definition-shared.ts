/**
 * Definition pieces shared by the contract endpoints. Client-safe.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

/**
 * Platform roles that may open contracts. Company roles are checked in the
 * repositories, so a user only reaches the companies they belong to.
 */
export const contractRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const contractErrorTypes = {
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

export const companyPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/companies/list/definition")).default.GET;
export const partnerPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/contacts/partner/list/definition")).default.GET;
export const projectPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/projects/project/list/definition")).default.GET;
export const productPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/products/catalog/list/definition")).default.GET;

export const contractDateSchema = z.iso
  .date()
  .refine((date) => date >= "1900-01-01" && date < "9900-01-01");

export const currencySchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{3}$/)
  .transform((value) => value.toUpperCase());

export const amountSchema = z.number().min(0).max(10_000_000_000);
export const daysSchema = z.number().int().min(0).max(3650);

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
export const EXAMPLE_CONTRACT_ID = "00000000-0000-4000-8000-0000000000d1";
export const EXAMPLE_PARTNER_ID = "00000000-0000-4000-8000-0000000000d2";
export const EXAMPLE_MILESTONE_ID = "00000000-0000-4000-8000-0000000000d3";
export const EXAMPLE_DOCUMENT_ID = "00000000-0000-4000-8000-0000000000d4";
export const EXAMPLE_PROJECT_ID = "00000000-0000-4000-8000-0000000000d5";
export const EXAMPLE_LINE_ID = "00000000-0000-4000-8000-0000000000d6";
export const invoicePickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/payment/invoice/list/definition")).default.GET;
export const billPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/payment/bill/list/definition")).default.GET;
