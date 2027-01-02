/**
 * Definition pieces shared by every sales order endpoint: the nine error
 * types, the platform roles that may open the Sales app (company roles are
 * checked in the repositories) and the order line schema.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import { lineShapeInput } from "@/finance/line-shape";

export const salesAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const salesErrorTypes = {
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

/** One order line as entered: discount in percent, tax rate as a fraction. */
export const salesLineInputSchema = z.object({
  productId: z.uuid().optional(),
  description: z.string().trim().min(1).max(500),
  quantity: z.number().min(0.0001).max(99_999_999),
  unitPrice: z.number().nonnegative().max(99_999_999),
  discountPercent: z.number().min(0).max(100).default(0),
  taxRate: z.number().min(0).max(1).default(0),
  ...lineShapeInput,
});

/** A quantity against one order line (deliveries and explicit invoicing). */
export const salesLineQuantitySchema = z.object({
  orderLineId: z.uuid(),
  quantity: z.number().min(0.0001).max(99_999_999),
});

export const SALES_EXAMPLE_IDS = {
  company: "123e4567-e89b-12d3-a456-426614174000",
  partner: "223e4567-e89b-12d3-a456-426614174000",
  warehouse: "323e4567-e89b-12d3-a456-426614174000",
  order: "423e4567-e89b-12d3-a456-426614174000",
  line: "523e4567-e89b-12d3-a456-426614174000",
  delivery: "623e4567-e89b-12d3-a456-426614174000",
  invoice: "723e4567-e89b-12d3-a456-426614174000",
  product: "823e4567-e89b-12d3-a456-426614174000",
} as const;
