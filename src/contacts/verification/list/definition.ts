/**
 * Contact verification: latest public-register result per contact and check.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import contactChecks from "../[partnerId]/definition";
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
  EXAMPLE_LIST_ITEMS,
  EXAMPLE_PARTNER_ID,
} from "../shared/examples";
import {
  VERIFICATION_LIST_MAX,
  verificationResultSchema,
} from "../shared/schema";

const VerificationListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VerificationListWidget })),
);

const VerificationListControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VerificationListControls })),
);

export const VERIFICATIONS_ALIAS = "contacts-verifications" as const;

const fields = customWidgetObject({
  render: VerificationListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(scopedTranslation, "fields.results"),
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
    items: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.items",
            hidden: true,
            schema: z.uuid(),
          }),
          partnerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.partnerId",
            hidden: true,
            schema: verificationResultSchema.shape.partnerId,
          }),
          partnerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.partnerName",
            schema: verificationResultSchema.shape.partnerName,
          }),
          checkKind: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.checkKind",
            options: VerificationCheckKindOptions,
            schema: verificationResultSchema.shape.checkKind,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status",
            options: VerificationStatusOptions,
            schema: verificationResultSchema.shape.status,
          }),
          finding: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.finding",
            schema: z.string().nullable(),
          }),
          checkedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.checkedAt",
            fieldType: FieldDataType.DATE,
            schema: verificationResultSchema.shape.checkedAt,
          }),
          country: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.country",
            hidden: true,
            schema: verificationResultSchema.shape.country,
          }),
          provider: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.provider",
            hidden: true,
            schema: verificationResultSchema.shape.provider,
          }),
          subject: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.subject",
            hidden: true,
            schema: verificationResultSchema.shape.subject,
          }),
          sourceDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.sourceDate",
            hidden: true,
            schema: verificationResultSchema.shape.sourceDate,
          }),
          stale: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.stale",
            hidden: true,
            schema: verificationResultSchema.shape.stale,
          }),
          details: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.results",
            hidden: true,
            schema: verificationResultSchema.shape.details,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contacts", "verification", "list"],
  aliases: [VERIFICATIONS_ALIAS],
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
    view: {
      rows: "items",
      identity: "id",
      title: "partnerName",
      columns: ["partnerName", "checkKind", "status", "finding", "checkedAt"],
      presentation: {
        reference: "checkKind",
        priority: ["status", "finding", "checkedAt"],
      },
      filters: ["status", "checkKind", "partnerId"],
      savable: ["status", "checkKind"],
      group: { field: "status" },
      paging: { kind: "complete", max: VERIFICATION_LIST_MAX },
      company: { request: "companyId", response: "scopeCompanyId" },
      create: false,
      empty: { title: "list.empty", hint: "list.emptyHint" },
      controls: VerificationListControlsLazy,
      open: resourceViewRef(fields, "items", contactChecks.GET, {
        urlPathParams: { partnerId: "partnerId" },
      }),
    },
  },
  fields,
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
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
        items: EXAMPLE_LIST_ITEMS,
      },
      onePartner: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        total: 2,
        warnings: 1,
        stale: 0,
        items: EXAMPLE_LIST_ITEMS,
      },
    },
  },
});

export type VerificationListRequest = typeof GET.types.RequestOutput;
export type VerificationListResponse = typeof GET.types.ResponseOutput;

export default { GET };
