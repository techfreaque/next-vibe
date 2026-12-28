/**
 * Partner Bulk Update Endpoint
 * PATCH: set one field on many contacts of a list selection. Every contact
 * runs through the normal update (its own permission and validation), and
 * the answer says per contact whether it changed and why not.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  BULK_EDIT_MAX_RECORDS,
  bulkEditResultSchema,
} from "next-vibe/core/definition/custom-columns";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import { partnerErrorTypes } from "../shared/errors";
import { partnerEditableFields } from "../shared/fields";

const PartnerBulkUpdateWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PartnerBulkUpdateWidget })),
);

/** The contact fields a selection can set at once. */
export const PARTNER_BULK_FIELDS = [
  "isCustomer",
  "isVendor",
  "defaultCurrency",
  "customerPaymentTermsDays",
  "vendorPaymentTermsDays",
  "customerPaymentTermsId",
  "vendorPaymentTermsId",
  "pricelistId",
  "country",
  "language",
] as const;

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["contacts", "partner", "bulk-update"],
  aliases: ["contacts-partner-bulk-update"],
  title: "bulkUpdate.title" as const,
  titleShort: "bulkUpdate.titleShort" as const,
  description: "bulkUpdate.description" as const,
  category: "contacts",
  subCategory: "Contacts: Partners",
  icon: "pencil" as const,
  tags: ["tags.contacts" as const, "tags.partner" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "action", recordOf: "partner", scope: "company" },
  options: {
    formOptions: { persistForm: false },
  },
  fields: customWidgetObject({
    render: PartnerBulkUpdateWidget,
    usage: { request: "data", response: true },
    children: {
      ids: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "fields.ids.label" as const,
        hidden: true,
        // Row identities: contact records and platform accounts (any uuid).
        schema: z.array(z.guid()).min(1).max(BULK_EDIT_MAX_RECORDS),
      }),
      isCustomer: partnerEditableFields.isCustomer,
      isVendor: partnerEditableFields.isVendor,
      defaultCurrency: partnerEditableFields.defaultCurrency,
      customerPaymentTermsDays: partnerEditableFields.customerPaymentTermsDays,
      vendorPaymentTermsDays: partnerEditableFields.vendorPaymentTermsDays,
      customerPaymentTermsId: partnerEditableFields.customerPaymentTermsId,
      vendorPaymentTermsId: partnerEditableFields.vendorPaymentTermsId,
      pricelistId: partnerEditableFields.pricelistId,
      country: partnerEditableFields.country,
      language: partnerEditableFields.language,

      updated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.updated" as const,
        schema: z.number().int().nonnegative(),
      }),
      failed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.failed" as const,
        schema: z.number().int().nonnegative(),
      }),
      results: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.results" as const,
        schema: z.array(bulkEditResultSchema),
      }),
    },
  }),
  errorTypes: partnerErrorTypes,
  successTypes: {
    title: "bulkUpdate.success.title" as const,
    description: "bulkUpdate.success.description" as const,
  },
  examples: {
    requests: {
      default: {
        ids: [
          "00000000-0000-0000-0000-000000000010",
          "00000000-0000-0000-0000-000000000011",
        ],
        customerPaymentTermsDays: 30,
      },
    },
    responses: {
      default: {
        updated: 1,
        failed: 1,
        results: [
          {
            id: "00000000-0000-0000-0000-000000000010",
            ok: true,
            message: null,
          },
          {
            id: "00000000-0000-0000-0000-000000000011",
            ok: false,
            message: "You do not have permission to change this contact.",
          },
        ],
      },
    },
  },
});

export type PartnerBulkUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type PartnerBulkUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
