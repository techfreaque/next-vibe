/**
 * Chart of Accounts — Financial Statement Notes & Profit Disposition Endpoint Definition
 * GET  — auto-assembles live GL, fixed assets, equity roll-forward, tax regime, periods, and persisted draft notes + Markdown/JSON export
 * POST — persists accountant policy narratives & profit/loss disposition proposal (optimistic revision lock; never posts GL)
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectOptionalField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  StatementNoteStatus,
  StatementNoteStatusDB,
  StatementNoteStatusOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";
import {
  entityMetadataSummarySchema,
  equityRollForwardSummarySchema,
  fixedAssetScheduleSummarySchema,
  keyBalanceSummarySchema,
  periodGovernanceSummarySchema,
  profitDispositionResolutionSchema,
  STATUTORY_DRAFT_DISCLAIMER,
} from "./model";

const StatementNotesWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StatementNotesWidget })),
);
const StatementNotesEditWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StatementNotesEditWidget })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const path = ["chart-of-accounts", "statements", "notes"] as const;

const persistedNoteSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(StatementNoteStatusDB),
  accountingPoliciesSummary: z.string(),
  goingConcernNote: z.string(),
  subsequentEventsNote: z.string().nullable(),
  contingentLiabilitiesNote: z.string().nullable(),
  profitDispositionResolution: profitDispositionResolutionSchema.nullable(),
  revision: z.number().int(),
  updatedAt: z.string(),
});

const errors = {
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title",
    description: "errors.unauthorized.description",
  },
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title",
    description: "errors.validation.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title",
    description: "errors.forbidden.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title",
    description: "errors.unknown.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title",
    description: "errors.conflict.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title",
    description: "errors.network.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title",
    description: "errors.notFound.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title",
    description: "errors.unsavedChanges.description",
  },
} as const;

const exampleCompanyId = "00000000-0000-4000-8000-000000000001";
const exampleNoteId = "00000000-0000-4000-8000-000000000002";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path,
  aliases: ["coa-statement-notes"],
  ui: { kind: "report", scope: "company", job: "close-month" },
  allowedRoles,
  defaultWebPinned: [UserRole.ADMIN, UserRole.PARTNER_ADMIN] as const,

  title: "title",
  titleShort: "titleShort",
  description: "description",
  icon: "file-text",
  category: "accounting",
  subCategory: "Ledger",
  tags: ["tags.ledger", "tags.statements", "tags.notes"],

  options: { formOptions: { autoSubmit: true, debounceMs: 300 } },

  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: StatementNotesWidget,
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        includeInCacheKey: true,
        label: "fields.companyId.label",
        description: "fields.companyId.description",
        placeholder: "fields.companyId.placeholder",
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        schema: z.string().uuid().optional(),
      }),
      fiscalYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        includeInCacheKey: true,
        label: "fields.fiscalYear.label",
        description: "fields.fiscalYear.description",
        placeholder: "fields.fiscalYear.placeholder",
        schema: z.coerce.number<number>().int().min(1900).max(9999).optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency.label",
        placeholder: "fields.currency.placeholder",
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^(?:[A-Z]{3})?$/)
          .optional(),
      }),

      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.disclaimer",
        schema: z.string(),
      }),
      entity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.entity",
        schema: entityMetadataSummarySchema,
      }),
      governance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.governance",
        schema: periodGovernanceSummarySchema,
      }),
      keyBalances: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.keyBalances",
        schema: keyBalanceSummarySchema,
      }),
      fixedAssets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.fixedAssets",
        schema: fixedAssetScheduleSummarySchema,
      }),
      equitySummary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.equitySummary",
        schema: equityRollForwardSummarySchema,
      }),
      persistedNote: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.persistedNote",
        schema: persistedNoteSchema.nullable(),
      }),
      markdownExport: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.markdownExport",
        schema: z.string(),
        hidden: true,
      }),
      jsonExport: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.jsonExport",
        schema: z.string(),
        hidden: true,
      }),
    },
  }),

  errorTypes: errors,
  successTypes: {
    title: "success.loadedTitle",
    description: "success.loadedDescription",
  },
  examples: {
    requests: {
      default: {
        companyId: exampleCompanyId,
        fiscalYear: 2026,
      },
    },
    responses: {
      default: {
        disclaimer: STATUTORY_DRAFT_DISCLAIMER,
        entity: {
          companyId: exampleCompanyId,
          companyName: "Example s.r.o.",
          companyType: "B2B",
          country: "SK",
          countryProfile: "SK",
          statementFramework: "SK_MUJ",
          currency: "EUR",
          fiscalYear: 2026,
          fiscalYearStartMonth: 1,
          periodFrom: "2026-01-01",
          periodThrough: "2026-12-31",
          taxRegime: null,
          taxId: null,
          registrationNumber: null,
          vatNumber: null,
          addressSummary: null,
        },
        governance: {
          totalPeriods: 1,
          openPeriods: 1,
          closedPeriods: 0,
          lockedPeriods: 0,
          draftEntryCount: 0,
          hasUnclosedPeriods: true,
          hasOpenDrafts: false,
        },
        keyBalances: {
          cashAndBank: 0,
          accountsReceivable: 0,
          inventory: 0,
          fixedAssetsNet: 0,
          accountsPayable: 0,
          totalDebt: 0,
          totalAssets: 0,
          totalLiabilities: 0,
          totalEquity: 0,
          totalRevenue: 0,
          totalExpenses: 0,
          netIncome: 0,
          isBalanced: true,
        },
        fixedAssets: {
          assetCount: 0,
          activeCount: 0,
          retiredCount: 0,
          registerGrossCost: 0,
          registerAccumulatedDepreciation: 0,
          registerNetBookValue: 0,
          glFixedAssetsGross: 0,
          glAccumulatedDepreciation: 0,
          glFixedAssetsNet: 0,
        },
        equitySummary: {
          openingEquity: 0,
          netIncome: 0,
          capitalMovements: 0,
          dividendsDistributions: 0,
          reserveMovements: 0,
          priorPeriodAndReserveAdjustments: 0,
          closingEquity: 0,
          difference: 0,
          reconciles: true,
        },
        persistedNote: null,
        markdownExport: "",
        jsonExport: "{}",
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path,
  aliases: ["coa-statement-notes-save"],
  ui: { kind: "action", scope: "company", job: "close-month" },
  admin: { hidden: true },
  allowedRoles,

  title: "saveTitle",
  titleShort: "saveTitleShort",
  description: "saveDescription",
  icon: "save",
  category: "accounting",
  subCategory: "Ledger",
  tags: ["tags.ledger", "tags.statements", "tags.notes"],

  options: { formOptions: { persistForm: false } },

  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: StatementNotesEditWidget,
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId.label",
        description: "fields.companyId.description",
        placeholder: "fields.companyId.placeholder",
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        schema: z.string().uuid(),
      }),
      fiscalYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.fiscalYear.label",
        description: "fields.fiscalYear.description",
        placeholder: "fields.fiscalYear.placeholder",
        schema: z.coerce.number<number>().int().min(1900).max(9999),
      }),
      expectedRevision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.expectedRevision.label",
        schema: z.coerce.number<number>().int().min(0).optional(),
        hidden: true,
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status.label",
        description: "fields.status.description",
        options: StatementNoteStatusOptions,
        schema: z
          .enum(StatementNoteStatusDB)
          .default(StatementNoteStatus.DRAFT),
      }),
      accountingPoliciesSummary: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.accountingPoliciesSummary.label",
        description: "fields.accountingPoliciesSummary.description",
        placeholder: "fields.accountingPoliciesSummary.placeholder",
        schema: z.string().trim().max(10_000).default(""),
      }),
      goingConcernNote: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.goingConcernNote.label",
        description: "fields.goingConcernNote.description",
        placeholder: "fields.goingConcernNote.placeholder",
        schema: z.string().trim().max(10_000).default(""),
      }),
      subsequentEventsNote: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.subsequentEventsNote.label",
        description: "fields.subsequentEventsNote.description",
        placeholder: "fields.subsequentEventsNote.placeholder",
        schema: z.string().trim().max(10_000).nullable().optional(),
      }),
      contingentLiabilitiesNote: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.contingentLiabilitiesNote.label",
        description: "fields.contingentLiabilitiesNote.description",
        placeholder: "fields.contingentLiabilitiesNote.placeholder",
        schema: z.string().trim().max(10_000).nullable().optional(),
      }),
      profitDispositionResolution: objectOptionalField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { request: "data" },
        children: {
          resolutionDate: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "widget.resolutionDate",
            schema: z
              .string()
              .regex(/^\d{4}-\d{2}-\d{2}$/u)
              .optional(),
          }),
          competentBody: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "widget.competentBody",
            schema: z.string().trim().max(200).optional(),
          }),
          netResult: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "widget.netResult",
            schema: z.coerce.number<number>().finite(),
          }),
          toLegalReserve: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "widget.toLegalReserve",
            schema: z.coerce.number<number>().finite(),
          }),
          toRetainedEarnings: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "widget.toRetainedEarnings",
            schema: z.coerce.number<number>().finite(),
          }),
          toDividends: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "widget.toDividends",
            schema: z.coerce.number<number>().finite(),
          }),
          toLossCoverage: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "widget.toLossCoverage",
            schema: z.coerce.number<number>().finite(),
          }),
          notes: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXTAREA,
            label: "widget.dispositionNotes",
            schema: z.string().trim().max(2000).optional(),
          }),
        },
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id",
        schema: z.string().uuid(),
      }),
      savedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.companyId",
        schema: z.string().uuid(),
      }),
      savedFiscalYear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.fiscalYear",
        schema: z.number().int(),
      }),
      savedStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.status",
        schema: z.enum(StatementNoteStatusDB),
      }),
      revision: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.revision",
        schema: z.number().int(),
      }),
      savedAccountingPoliciesSummary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.accountingPoliciesSummary.label",
        schema: z.string(),
      }),
      savedGoingConcernNote: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.goingConcernNote.label",
        schema: z.string(),
      }),
      savedSubsequentEventsNote: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.subsequentEventsNote.label",
        schema: z.string().nullable(),
      }),
      savedContingentLiabilitiesNote: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contingentLiabilitiesNote.label",
        schema: z.string().nullable(),
      }),
      savedProfitDispositionResolution: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.profitDispositionResolution.label",
        schema: profitDispositionResolutionSchema.nullable(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.updatedAt",
        schema: z.string(),
      }),
      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.disclaimer",
        schema: z.string(),
      }),
    },
  }),

  errorTypes: errors,
  successTypes: {
    title: "success.savedTitle",
    description: "success.savedDescription",
  },
  examples: {
    requests: {
      default: {
        companyId: exampleCompanyId,
        fiscalYear: 2026,
        status: StatementNoteStatus.DRAFT,
        accountingPoliciesSummary: "Prepared on historical cost basis.",
        goingConcernNote: "Prepared on a going concern basis.",
      },
    },
    responses: {
      default: {
        id: exampleNoteId,
        savedCompanyId: exampleCompanyId,
        savedFiscalYear: 2026,
        savedStatus: StatementNoteStatus.DRAFT,
        revision: 1,
        savedAccountingPoliciesSummary: "Prepared on historical cost basis.",
        savedGoingConcernNote: "Prepared on a going concern basis.",
        savedSubsequentEventsNote: null,
        savedContingentLiabilitiesNote: null,
        savedProfitDispositionResolution: null,
        updatedAt: "2026-12-31T10:00:00.000Z",
        disclaimer: STATUTORY_DRAFT_DISCLAIMER,
      },
    },
  },
});

export type StatementNotesGetRequestOutput = typeof GET.types.RequestOutput;
export type StatementNotesGetResponseOutput = typeof GET.types.ResponseOutput;
export type StatementNotesPostRequestOutput = typeof POST.types.RequestOutput;
export type StatementNotesPostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
