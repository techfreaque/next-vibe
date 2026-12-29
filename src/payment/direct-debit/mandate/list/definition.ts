/**
 * Mandates: which customers allowed a direct debit, and whether it still holds.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  MandateScheme,
  MandateSchemeOptions,
  MandateStatus,
  MandateStatusDB,
  MandateStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  directDebitErrorTypes,
  directDebitRoles,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_MANDATE_ID,
  EXAMPLE_PARTNER_ID,
  mandateRowSchema,
} from "../../shared/endpoint-basics";
import mandateGet from "../[mandateId]/definition";

const MandateListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MandateListWidget })),
);

const MandateListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MandateListControls })),
);

const fields = customWidgetObject({
  render: MandateListWidgetLazy,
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
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      includeInCacheKey: true,
      options: MandateStatusOptions,
      schema: z.enum(MandateStatusDB).optional(),
    }),

    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    activeCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "enums.mandateStatus.active" as const,
      schema: z.number().int().nonnegative(),
    }),
    expiredCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "enums.mandateStatus.expired" as const,
      schema: z.number().int().nonnegative(),
    }),
    revokedCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "enums.mandateStatus.revoked" as const,
      schema: z.number().int().nonnegative(),
    }),
    mandates: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: mandateRowSchema.shape.id,
          }),
          partnerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: mandateRowSchema.shape.partnerId,
          }),
          partnerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.partnerId" as const,
            schema: mandateRowSchema.shape.partnerName,
          }),
          reference: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.reference" as const,
            schema: mandateRowSchema.shape.reference,
          }),
          scheme: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.scheme" as const,
            options: [...MandateSchemeOptions],
            schema: mandateRowSchema.shape.scheme,
          }),
          signedOn: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.signedOn" as const,
            fieldType: FieldDataType.DATE,
            schema: mandateRowSchema.shape.signedOn,
          }),
          debtorName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.debtorName" as const,
            schema: mandateRowSchema.shape.debtorName,
          }),
          iban: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.iban" as const,
            schema: mandateRowSchema.shape.iban,
          }),
          bic: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.bic" as const,
            schema: mandateRowSchema.shape.bic,
          }),
          lastCollectionOn: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.lastCollection" as const,
            fieldType: FieldDataType.DATE,
            schema: mandateRowSchema.shape.lastCollectionOn,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: [...MandateStatusOptions],
            schema: mandateRowSchema.shape.status,
          }),
          revokedOn: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.revokedOn" as const,
            fieldType: FieldDataType.DATE,
            schema: mandateRowSchema.shape.revokedOn,
          }),
          revokeReason: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.revokeReason" as const,
            schema: mandateRowSchema.shape.revokeReason,
          }),
          note: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.note" as const,
            schema: mandateRowSchema.shape.note,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "direct-debit", "mandate", "list"],
  aliases: ["direct-debit-mandates", "sepa-mandates"],
  allowedRoles: directDebitRoles,
  title: "mandates.title" as const,
  titleShort: "mandates.title" as const,
  description: "mandates.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-text" as const,
  tags: ["tags.directDebit" as const, "tags.sepa" as const],
  ui: {
    kind: "collection",
    recordOf: "direct-debit-mandate",
    job: "get-paid",
    scope: "company",
    view: {
      rows: "mandates",
      identity: "id",
      title: "partnerName",
      presentation: {
        reference: "reference",
        priority: ["iban", "lastCollectionOn", "status"],
      },
      columns: [
        "partnerName",
        "reference",
        "scheme",
        "signedOn",
        "iban",
        "lastCollectionOn",
        "status",
      ],
      filters: ["status"],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId" },
      savable: ["status"],
      presets: [
        {
          id: "active",
          title: "enums.mandateStatus.active",
          request: { status: MandateStatus.ACTIVE },
          count: "activeCount",
        },
        {
          id: "expired",
          title: "enums.mandateStatus.expired",
          request: { status: MandateStatus.EXPIRED },
          count: "expiredCount",
        },
        {
          id: "revoked",
          title: "enums.mandateStatus.revoked",
          request: { status: MandateStatus.REVOKED },
          count: "revokedCount",
        },
      ],
      create: false,
      empty: { title: "mandates.empty", hint: "mandates.emptyHint" },
      controls: MandateListControls,
      open: resourceViewRef(fields, "mandates", mandateGet.GET, {
        urlPathParams: { mandateId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: directDebitErrorTypes,
  successTypes: {
    title: "mandates.success" as const,
    description: "mandates.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        canManage: true,
        activeCount: 1,
        expiredCount: 0,
        revokedCount: 0,
        mandates: [
          {
            id: EXAMPLE_MANDATE_ID,
            partnerId: EXAMPLE_PARTNER_ID,
            partnerName: "Example Customer GmbH",
            reference: "MNDT-0001",
            scheme: MandateScheme.CORE,
            signedOn: "2026-11-02",
            debtorName: "Example Customer GmbH",
            iban: "AT611904300234573201",
            bic: null,
            status: MandateStatus.ACTIVE,
            lastCollectionOn: null,
            revokedOn: null,
            revokeReason: null,
            note: null,
          },
        ],
      },
    },
  },
});

export type MandateListRequest = typeof GET.types.RequestOutput;
export type MandateListResponse = typeof GET.types.ResponseOutput;

export default { GET };
