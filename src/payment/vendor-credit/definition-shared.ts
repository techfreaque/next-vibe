/**
 * Definition pieces shared by every supplier credit note endpoint: the nine
 * error types, the platform roles that may open it (company roles are
 * checked in the repositories), the line input schema and example ids.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

export const vendorCreditAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const vendorCreditErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title",
    description: "errors.validation.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title",
    description: "errors.network.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title",
    description: "errors.unauthorized.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title",
    description: "errors.forbidden.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title",
    description: "errors.notFound.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title",
    description: "errors.unknown.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title",
    description: "errors.unsavedChanges.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title",
    description: "errors.conflict.description",
  },
} as const;

/**
 * One credit note line as entered. With `originalBillLineId` the line
 * credits that bill line: description, price and VAT rate default to the
 * bill's and the account is the one the bill booked. Without it the line
 * is free (rebate, price reduction) and needs description, price and account.
 */
export const vendorCreditLineInputSchema = z.object({
  originalBillLineId: z.uuid().optional(),
  description: z.string().trim().min(1).max(500).optional(),
  accountId: z.uuid().optional(),
  productId: z.uuid().optional(),
  quantity: z.number().min(0.0001).max(99_999_999),
  unitPrice: z.number().nonnegative().max(99_999_999).optional(),
  taxRate: z.number().min(0).max(1).optional(),
});

export type VendorCreditLineInput = z.infer<typeof vendorCreditLineInputSchema>;

export const VENDOR_CREDIT_EXAMPLE_IDS = {
  company: "123e4567-e89b-12d3-a456-426614174000",
  vendor: "223e4567-e89b-12d3-a456-426614174000",
  bill: "323e4567-e89b-12d3-a456-426614174000",
  billLine: "423e4567-e89b-12d3-a456-426614174000",
  note: "523e4567-e89b-12d3-a456-426614174000",
  line: "623e4567-e89b-12d3-a456-426614174000",
  allocation: "723e4567-e89b-12d3-a456-426614174000",
  account: "823e4567-e89b-12d3-a456-426614174000",
  entry: "923e4567-e89b-12d3-a456-426614174000",
} as const;

export const VENDOR_CREDIT_LIST_ALIAS = "vendor-credit-notes" as const;
