/**
 * Partner Archive Endpoint
 * POST: archive (or restore) a contact. History stays untouched.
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
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { PartnerKind } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { partnerErrorTypes } from "../../shared/errors";
import { partnerSummaryResponse } from "../../shared/fields";

const PartnerArchiveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PartnerArchiveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contacts", "partner", "[partnerId]", "archive"],
  aliases: ["contacts-partner-archive"],
  title: "archive.title" as const,
  titleShort: "archive.titleShort" as const,
  description: "archive.description" as const,
  category: "contacts",
  subCategory: "Contacts: Partners",
  icon: "archive" as const,
  tags: ["tags.contacts" as const, "tags.partner" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  fields: customWidgetObject({
    render: PartnerArchiveWidgetLazy,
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
      restore: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.restore.label" as const,
        description: "fields.restore.description" as const,
        columns: 12,
        schema: z.boolean().default(false),
      }),

      partner: partnerSummaryResponse,
    },
  }),

  errorTypes: partnerErrorTypes,

  successTypes: {
    title: "archive.success.title" as const,
    description: "archive.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { partnerId: "00000000-0000-4000-8000-000000000010" },
    },
    requests: {
      default: { restore: false },
    },
    responses: {
      default: {
        partner: {
          id: "00000000-0000-4000-8000-000000000010",
          companyId: "00000000-0000-4000-8000-000000000001",
          name: "Northwind Trading GmbH",
          kind: PartnerKind.COMPANY,
          parentId: null,
          code: "C-1001",
          email: "billing@example.com",
          isCustomer: true,
          isVendor: false,
          isActive: false,
          updatedAt: "2026-12-07T12:00:00.000Z",
        },
      },
    },
  },
});

export type PartnerArchiveRequestOutput = typeof POST.types.RequestOutput;
export type PartnerArchiveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
