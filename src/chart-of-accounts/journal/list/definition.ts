/**
 * Chart of Accounts — Journal List Endpoint Definition
 * GET — list journal entries with filters
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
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
import { collectionAmountSchema } from "next-vibe/unified-ui/templates/collection/model";
import { z } from "zod";

import {
  JournalEntryStatusDB,
  JournalEntryStatusOptions,
  JournalSourceTypeDB,
  JournalSourceTypeOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { accountingDateSchema } from "../../shared/calendar-date";
import entryDetail from "../[entryId]/get/definition";

const CoaJournalListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CoaJournalListWidget })),
);

const journalDateSchema = accountingDateSchema.transform((date) =>
  date.toISOString().slice(0, 10),
);

const JournalCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.JournalCollectionControls })),
);

export const JOURNAL_LIST_ALIAS = "coa-journal-list" as const;

const fields = customWidgetObject({
  render: CoaJournalListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(
      scopedTranslation,
      "journalList.response.debitTotal",
    ),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "journalList.companyId.label" as const,
      description: "journalList.companyId.description" as const,
      placeholder: "journalList.companyId.placeholder" as const,
      columns: 12,
      schema: z.string().uuid().optional(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    periodId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "journalList.periodId.label" as const,
      description: "journalList.periodId.description" as const,
      placeholder: "journalList.periodId.placeholder" as const,
      columns: 12,
      schema: z.string().uuid().optional(),
      listEndpoint: async () =>
        (await import("../../period/list/definition")).default.GET,
      labelField: "name",
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "journalList.search.label" as const,
      description: "journalList.search.description" as const,
      placeholder: "journalList.search.placeholder" as const,
      columns: 12,
      schema: z.string().trim().max(120).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "journalList.status.label" as const,
      description: "journalList.status.description" as const,
      placeholder: "journalList.status.placeholder" as const,
      columns: 6,
      options: JournalEntryStatusOptions,
      schema: z.enum(JournalEntryStatusDB).optional(),
    }),
    sourceType: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "journalList.sourceType.label" as const,
      description: "journalList.sourceType.description" as const,
      placeholder: "journalList.sourceType.placeholder" as const,
      columns: 6,
      options: JournalSourceTypeOptions,
      schema: z.enum(JournalSourceTypeDB).optional(),
    }),
    sourceTypes: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.MULTISELECT,
      label: "journalList.sourceType.label" as const,
      options: JournalSourceTypeOptions,
      includeInCacheKey: true,
      schema: z.array(z.enum(JournalSourceTypeDB)).optional(),
      hidden: true,
    }),
    dateFrom: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "journalList.dateFrom.label" as const,
      description: "journalList.dateFrom.description" as const,
      placeholder: "journalList.dateFrom.placeholder" as const,
      columns: 6,
      schema: journalDateSchema.optional(),
    }),
    dateTo: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "journalList.dateTo.label" as const,
      description: "journalList.dateTo.description" as const,
      placeholder: "journalList.dateTo.placeholder" as const,
      columns: 6,
      schema: journalDateSchema.optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "journalList.page.label" as const,
      columns: 6,
      schema: z.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "journalList.pageSize.label" as const,
      columns: 6,
      schema: z.number().int().min(1).max(100).default(20),
    }),
    entries: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      columns: 12,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "journalList.response.id" as const,
            schema: z.string(),
          }),
          entryNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "journalList.response.entryNumber" as const,
            schema: z.string(),
          }),
          date: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "journalList.response.date" as const,
            schema: dateSchema,
          }),
          description: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "journalList.response.description" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "journalList.response.status" as const,
            options: JournalEntryStatusOptions,
            schema: z.enum(JournalEntryStatusDB),
          }),
          amount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "journalList.response.amount" as const,
            schema: z.number(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "journalList.response.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          corrected: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "journalList.response.status",
            hidden: true,
            schema: z.boolean().optional(),
          }),
          previousAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "journalList.response.amount",
            hidden: true,
            schema: z.number().optional(),
          }),
          debitTotals: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "journalList.response.debitTotal",
            schema: z
              .array(z.object({ currency: z.string(), amount: z.number() }))
              .optional(),
          }),
          sourceType: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "journalList.response.sourceType" as const,
            options: JournalSourceTypeOptions,
            schema: z.enum(JournalSourceTypeDB),
          }),
          postedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "journalList.response.postedAt" as const,
            schema: dateSchema.nullable(),
          }),
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "journalCreate.companyId.label" as const,
            hidden: true,
            schema: z.string(),
          }),
          companyName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "journalCreate.companyId.label" as const,
            schema: z.string().nullable(),
          }),
        },
      }),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "journalCreate.companyId.label" as const,
      hidden: true,
      schema: z.string().uuid().nullable().optional(),
    }),
    totalCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "journalList.response.totalCount" as const,
      schema: z.number(),
    }),
    totalsByCurrency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "journalList.response.amount",
      hidden: true,
      schema: z.array(collectionAmountSchema).optional(),
    }),
    /** All entries that match, not only this page. Older servers send none. */
    countsBySource: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "journalList.response.totalCount" as const,
      hidden: true,
      schema: z
        .array(
          z.object({
            sourceType: z.enum(JournalSourceTypeDB),
            status: z.enum(JournalEntryStatusDB),
            count: z.number(),
          }),
        )
        .optional(),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "journal", "list"],
  aliases: [JOURNAL_LIST_ALIAS],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  defaultWebPinned: [UserRole.ADMIN, UserRole.PARTNER_ADMIN] as const,

  title: "journalList.title" as const,
  titleShort: "journalList.titleShort" as const,
  description: "journalList.description" as const,
  icon: "list",
  category: "accounting",
  subCategory: "Journal",
  tags: ["tags.journal" as const],

  fields,

  ui: {
    kind: "collection",
    recordOf: "journal-entry",
    scope: "company",
    view: {
      rows: "entries",
      identity: "id",
      title: "entryNumber",
      presentation: {
        heading: "description",
        reference: "entryNumber",
        priority: ["amount", "status", "date"],
      },
      columns: [
        "entryNumber",
        "date",
        "description",
        "sourceType",
        "amount",
        "status",
      ],
      filters: [
        "search",
        "status",
        "sourceType",
        "sourceTypes",
        "periodId",
        "dateFrom",
        "dateTo",
      ],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "totalCount",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "status", filter: "status" },
      savable: ["status", "sourceType", "periodId"],
      sums: [
        { field: "amount", currency: "currency", total: "totalsByCurrency" },
      ],
      open: resourceViewRef(fields, "entries", entryDetail.GET, {
        urlPathParams: { entryId: "id" },
      }),
      controls: JournalCollectionControls,
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "journalList.success.title" as const,
    description: "journalList.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        page: 1,
        pageSize: 20,
      },
    },
    responses: {
      default: {
        entries: [],
        selectedCompanyId: null,
        totalCount: 0,
      },
    },
  },
});

export type CoaJournalListRequestInput = typeof GET.types.RequestInput;
export type CoaJournalListRequestOutput = typeof GET.types.RequestOutput;
export type CoaJournalListResponseInput = typeof GET.types.ResponseInput;
export type CoaJournalListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
