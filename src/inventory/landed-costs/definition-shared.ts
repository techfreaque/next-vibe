/**
 * Definition pieces shared by the landed cost endpoints. Client-safe.
 */

import {
  EndpointErrorTypes,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { inventoryAllowedRoles } from "../allowed-roles";
import {
  LandedCostMethod,
  LandedCostMethodDB,
  LandedCostMethodOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";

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

export const landedCostRowFields = {
  id: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.uuid(),
  }),
  reference: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.reference",
    schema: z.string(),
  }),
  billNumber: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.billId",
    schema: z.string().nullable(),
  }),
  supplierName: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.supplier",
    schema: z.string().nullable(),
  }),
  method: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    text: "fields.method",
    options: LandedCostMethodOptions,
    schema: z.enum(LandedCostMethodDB),
  }),
  allocationDate: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.date",
    schema: z.string(),
  }),
  currency: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.currency",
    schema: z.string(),
  }),
  amount: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.amount",
    schema: z.string(),
  }),
  inventoryAmount: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.inventoryAmount",
    schema: z.string(),
  }),
  cogsAmount: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.cogsAmount",
    schema: z.string(),
  }),
  lots: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.lotCount",
    schema: z.number().int().nonnegative(),
  }),
  journalEntryId: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.journalEntry",
    schema: z.uuid().nullable(),
  }),
  skipReason: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.skipReason",
    schema: z.string().nullable(),
  }),
};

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

export const landedCostExample = {
  id: EXAMPLE_LANDED_ID,
  reference: "FR-2026-044",
  billNumber: "FR-2026-044",
  supplierName: "Fast Freight s.r.o.",
  method: LandedCostMethod.VALUE,
  allocationDate: "2026-12-11",
  currency: "EUR",
  amount: "120.00",
  inventoryAmount: "90.00",
  cogsAmount: "30.00",
  lots: 1,
  journalEntryId: EXAMPLE_ENTRY_ID,
  skipReason: null,
};

export const landedCostLineExample = {
  lotId: EXAMPLE_LOT_ID,
  lotNumber: "LOT-2026-001",
  productName: "Office chair",
  receivedQty: 40,
  onHandQty: 30,
  basis: 2000,
  amount: "120.00",
  inventoryAmount: "90.00",
  cogsAmount: "30.00",
  unitCostBefore: "50.0000",
  unitCostAfter: "53.0000",
};
