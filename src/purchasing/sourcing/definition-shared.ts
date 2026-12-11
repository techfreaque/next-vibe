/**
 * Definition pieces shared by the sourcing endpoints (requisitions, RFQs,
 * supplier performance). Client-safe.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { z } from "zod";

export { purchasingAllowedRoles as sourcingRoles } from "../allowed-roles";

export const sourcingErrorTypes = {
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

export const vendorPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/purchasing/vendor/list/definition")).default.GET;
export const productPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/products/catalog/list/definition")).default.GET;
export const companyPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/companies/list/definition")).default.GET;

export const sourcingDateSchema = z.iso
  .date()
  .refine((date) => date >= "1900-01-01" && date < "9900-01-01");

export const currencySchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{3}$/)
  .transform((value) => value.toUpperCase());

export const quantitySchema = z.number().positive().max(100_000_000);
export const priceSchema = z.number().min(0).max(10_000_000_000);

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
export const EXAMPLE_REQUISITION_ID = "00000000-0000-4000-8000-0000000000c1";
export const EXAMPLE_RFQ_ID = "00000000-0000-4000-8000-0000000000c2";
export const EXAMPLE_VENDOR_ID = "00000000-0000-4000-8000-0000000000c3";
export const EXAMPLE_VENDOR_B_ID = "00000000-0000-4000-8000-0000000000c4";
export const EXAMPLE_LINE_ID = "00000000-0000-4000-8000-0000000000c5";
export const EXAMPLE_ORDER_ID = "00000000-0000-4000-8000-0000000000c6";
