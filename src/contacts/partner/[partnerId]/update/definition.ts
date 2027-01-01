/**
 * Partner Update Endpoint
 * PATCH: change a contact's details. Issued documents keep their snapshot.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { PartnerKind } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { partnerErrorTypes } from "../../shared/errors";
import {
  partnerEditableFields,
  partnerInvoiceAddressFields,
  partnerKindField,
  partnerSummaryResponse,
} from "../../shared/fields";

const PartnerUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PartnerUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["contacts", "partner", "[partnerId]", "update"],
  aliases: ["contacts-partner-update"],
  title: "update.title" as const,
  titleShort: "update.titleShort" as const,
  description: "update.description" as const,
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

  options: {
    mutationOptions: {
      onSuccess: async ({ logger, pathParams: { partnerId } }) => {
        const [{ apiClient }, detail, list] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../get/definition"),
          import("../../list/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpoint(detail.default.GET, logger, {
            urlPathParams: { partnerId },
          }),
          apiClient.refetchEndpoint(list.default.GET, logger),
        ]);
      },
    },
  },

  fields: customWidgetObject({
    render: PartnerUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      partnerId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.partnerId.label" as const,
        description: "fields.partnerId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      // Where the form opens; nothing is stored.
      openSection: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.openSection.label" as const,
        description: "fields.openSection.description" as const,
        hidden: true,
        schema: z.enum(["invoice"]).optional(),
      }),
      kind: partnerKindField,
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name.label" as const,
        description: "fields.name.description" as const,
        placeholder: "fields.name.placeholder" as const,
        columns: 8,
        schema: z.string().trim().min(1).max(255).optional(),
      }),
      ...partnerEditableFields,
      ...partnerInvoiceAddressFields,

      partner: partnerSummaryResponse,
      savedPhone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.phone.label" as const,
        schema: z.string().nullable(),
      }),
      savedAddress: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.sectionAddress" as const,
        schema: z.string().nullable(),
      }),
      savedInvoiceAddress: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "enums.partnerAddressType.invoice" as const,
        schema: z.string().nullable(),
      }),
    },
  }),

  errorTypes: partnerErrorTypes,

  successTypes: {
    title: "update.success.title" as const,
    description: "update.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { partnerId: "00000000-0000-4000-8000-000000000010" },
    },
    requests: {
      default: {
        email: "invoices@example.com",
        customerPaymentTermsDays: 30,
      },
    },
    responses: {
      default: {
        savedPhone: "+49 30 555 0102",
        savedAddress: "Musterweg 18, 10115 Berlin",
        savedInvoiceAddress: "Postfach 4410, 10117 Berlin",
        partner: {
          id: "00000000-0000-4000-8000-000000000010",
          companyId: "00000000-0000-4000-8000-000000000001",
          name: "Northwind Trading GmbH",
          kind: PartnerKind.COMPANY,
          parentId: null,
          code: "C-1001",
          email: "invoices@example.com",
          isCustomer: true,
          isVendor: false,
          isActive: true,
          updatedAt: "2026-12-07T11:00:00.000Z",
        },
      },
    },
  },
});

export type PartnerUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type PartnerUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
