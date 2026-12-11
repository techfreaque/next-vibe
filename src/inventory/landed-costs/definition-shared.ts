/**
 * Definition pieces shared by the landed cost endpoints. Client-safe.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { z } from "zod";

import { inventoryAllowedRoles } from "../allowed-roles";
import { LandedCostMethodDB } from "./enum";

export const landedCostRoles = inventoryAllowedRoles;

export const landedCostErrorTypes = {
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

export const landedCostLineSchema = z.object({
  lotId: z.uuid(),
  lotNumber: z.string(),
  productName: z.string(),
  receivedQty: z.number(),
  onHandQty: z.number(),
  basis: z.number(),
  amount: z.string(),
  inventoryAmount: z.string(),
  cogsAmount: z.string(),
  unitCostBefore: z.string().nullable(),
  unitCostAfter: z.string().nullable(),
});
export type LandedCostLineOut = z.infer<typeof landedCostLineSchema>;

export const landedCostRowSchema = z.object({
  id: z.uuid(),
  reference: z.string(),
  billNumber: z.string().nullable(),
  supplierName: z.string().nullable(),
  method: z.enum(LandedCostMethodDB),
  allocationDate: z.string(),
  currency: z.string(),
  amount: z.string(),
  inventoryAmount: z.string(),
  cogsAmount: z.string(),
  lots: z.number().int().nonnegative(),
  journalEntryId: z.uuid().nullable(),
  skipReason: z.string().nullable(),
});
export type LandedCostRowOut = z.infer<typeof landedCostRowSchema>;

export const openLotSchema = z.object({
  lotId: z.uuid(),
  lotNumber: z.string(),
  productName: z.string(),
  warehouseName: z.string(),
  receivedAt: z.string(),
  receivedQty: z.number(),
  onHandQty: z.number(),
  unitCost: z.string().nullable(),
  sourceReference: z.string().nullable(),
  landedSoFar: z.string(),
});

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
export const EXAMPLE_LOT_ID = "00000000-0000-4000-8000-0000000000c1";
export const EXAMPLE_LANDED_ID = "00000000-0000-4000-8000-0000000000c2";
export const EXAMPLE_ENTRY_ID = "00000000-0000-4000-8000-0000000000c3";
