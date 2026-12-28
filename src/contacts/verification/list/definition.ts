/**
 * Contact verification: latest public-register result per contact and check.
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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  VerificationCheckKindDB,
  VerificationCheckKindOptions,
  VerificationStatusDB,
  VerificationStatusOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { verificationErrorTypes } from "../shared/errors";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_PARTNER_ID,
  EXAMPLE_RESULTS,
} from "../shared/examples";
import { verificationResultSchema } from "../shared/schema";

const VerificationListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VerificationListWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contacts", "verification", "list"],
  aliases: ["contacts-verifications"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "contacts",
  subCategory: "Contacts: Verification" as const,
  icon: "user-check" as const,
  tags: [
    "tags.verification" as const,
    "tags.compliance" as const,
    "tags.contacts" as const,
  ],
  ui: {
    kind: "collection",
    recordOf: "partner-verification",
    scope: "company",
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: VerificationListWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      partnerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.partnerId" as const,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../partner/list/definition")).default.GET,
        labelField: "name",
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: VerificationStatusOptions,
        schema: z.enum(VerificationStatusDB).optional(),
      }),
      checkKind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.checkKind" as const,
        includeInCacheKey: true,
        options: VerificationCheckKindOptions,
        schema: z.enum(VerificationCheckKindDB).optional(),
      }),

      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.total" as const,
        schema: z.number().int().nonnegative(),
      }),
      warnings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.warnings" as const,
        schema: z.number().int().nonnegative(),
      }),
      stale: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.stale" as const,
        schema: z.number().int().nonnegative(),
      }),
      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.items" as const,
        schema: z.array(verificationResultSchema),
      }),
    },
  }),
  errorTypes: verificationErrorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: EXAMPLE_COMPANY_ID },
      onePartner: {
        companyId: EXAMPLE_COMPANY_ID,
        partnerId: EXAMPLE_PARTNER_ID,
      },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        total: 2,
        warnings: 1,
        stale: 0,
        items: EXAMPLE_RESULTS.filter((item) => item.id !== null),
      },
      onePartner: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        total: 2,
        warnings: 1,
        stale: 0,
        items: EXAMPLE_RESULTS.filter((item) => item.id !== null),
      },
    },
  },
});

export type VerificationListRequest = typeof GET.types.RequestOutput;
export type VerificationListResponse = typeof GET.types.ResponseOutput;

export default { GET };
