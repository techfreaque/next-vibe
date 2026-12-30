import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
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
  DEFAULT_DAY_COUNT_BASIS,
  LATE_CHARGE_ACTIONS,
  LATE_CHARGE_DRAFT_STATUSES,
  LATE_CHARGE_REGIMES,
} from "../enum";
import { scopedTranslation } from "../i18n";
import draft from "./[id]/definition";
import {
  allowedRoles,
  errorTypes,
  LATE_CHARGE_LIST_LIMIT,
  lateChargeDraftItemSchema,
  lateChargeFilters,
  lateChargeStatusOptions,
  overdueInvoiceItemSchema,
} from "./[id]/shared/fields";
import { refreshLateCharges } from "./[id]/shared/refresh";
import { LATE_CHARGES_ALIAS } from "./layout";

const LateChargesGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.LateChargesGetWidget,
  })),
);

const LateChargesPostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.LateChargesPostWidget,
  })),
);

const lateChargeSummarySchema = z.object({
  draftCount: z.number().int().nonnegative(),
  approvedCount: z.number().int().nonnegative(),
  waivedCount: z.number().int().nonnegative(),
  overdueInvoiceCount: z.number().int().nonnegative(),
});

const LateChargeControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LateChargeControls })),
);

const fields = customWidgetObject({
  render: LateChargesGetWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...lateChargeFilters,
    ...dashboardFields(scopedTranslation, { period: "fields.asOfDate" }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      includeInCacheKey: true,
      options: lateChargeStatusOptions,
      schema: z.enum(LATE_CHARGE_DRAFT_STATUSES).optional(),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId" as const,
      schema: z.uuid(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.canManage" as const,
      schema: z.boolean(),
    }),
    evaluatedAsOfDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.asOfDate" as const,
      schema: z.string(),
    }),
    disclaimer: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.disclaimer" as const,
      schema: z.string(),
    }),
    summary: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.summary" as const,
      schema: lateChargeSummarySchema,
    }),
    drafts: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.draftId",
            schema: lateChargeDraftItemSchema.shape.id,
            hidden: true,
          }),
          invoiceNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.invoiceNumber",
            schema: lateChargeDraftItemSchema.shape.invoiceNumber,
          }),
          asOfDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.asOfDate",
            schema: lateChargeDraftItemSchema.shape.asOfDate,

            fieldType: FieldDataType.DATE,
          }),
          daysOverdue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.daysOverdue",
            schema: lateChargeDraftItemSchema.shape.daysOverdue,
          }),
          totalChargeAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.totalChargeAmount",
            schema: lateChargeDraftItemSchema.shape.totalChargeAmount,
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency",
            schema: lateChargeDraftItemSchema.shape.currency,
            hidden: true,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status",
            options: lateChargeStatusOptions,
            schema: lateChargeDraftItemSchema.shape.status,
          }),
        },
      }),
    }),
    overdueInvoices: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.overdueInvoices" as const,
      schema: z.array(overdueInvoiceItemSchema),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "credit-control", "late-charges"],
  aliases: [LATE_CHARGES_ALIAS],
  title: "lateCharges.title" as const,
  titleShort: "lateCharges.titleShort" as const,
  description: "lateCharges.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "scale" as const,
  tags: [
    "tags.payment" as const,
    "tags.creditControl" as const,
    "tags.lateCharges" as const,
  ],
  allowedRoles,
  ui: {
    kind: "collection",
    recordOf: "late-charge-draft",
    scope: "company",
    view: {
      rows: "drafts",
      identity: "id",
      title: "invoiceNumber",
      columns: [
        "invoiceNumber",
        "asOfDate",
        "daysOverdue",
        "status",
        "totalChargeAmount",
      ],
      presentation: {
        reference: "asOfDate",
        priority: ["totalChargeAmount", "status"],
      },
      filters: ["invoiceId", "status", "asOfDate"],
      paging: { kind: "complete", max: LATE_CHARGE_LIST_LIMIT },
      company: { request: "companyId", response: "selectedCompanyId" },
      money: [{ field: "totalChargeAmount", currency: "currency" }],
      open: resourceViewRef(fields, "drafts", draft.GET, {
        urlPathParams: { id: "id" },
      }),
      empty: { title: "lateCharges.emptyDrafts" },
      controls: LateChargeControlsLazy,
      create: false,
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, debounceMs: 250, persistForm: false },
  },
  fields,
  errorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
      },
    },
    responses: {
      default: {
        view: {
          dashboard: LATE_CHARGES_ALIAS,
          title: "Late fees",
          companyId: "00000000-0000-4000-8000-000000000001",
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        canManage: true,
        evaluatedAsOfDate: "2026-07-01",
        disclaimer:
          "Draft late-payment interest and penalty calculation using configured rates. Verify the statutory rate, B2B applicability, and contract terms with your accountant or legal adviser before issuing a charge.",
        summary: {
          draftCount: 0,
          approvedCount: 0,
          waivedCount: 0,
          overdueInvoiceCount: 0,
        },
        drafts: [],
        overdueInvoices: [],
      },
    },
  },
  successTypes: {
    title: "lateCharges.loadSuccess" as const,
    description: "lateCharges.description" as const,
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "credit-control", "late-charges"],
  aliases: ["credit-control-late-charges-save"],
  title: "lateCharges.saveTitle" as const,
  titleShort: "lateCharges.saveTitleShort" as const,
  description: "lateCharges.saveDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "save" as const,
  tags: [
    "tags.payment" as const,
    "tags.creditControl" as const,
    "tags.lateCharges" as const,
  ],
  allowedRoles,
  options: {
    mutationOptions: { onSuccess: ({ logger }) => refreshLateCharges(logger) },
  },
  fields: customWidgetObject({
    render: LateChargesPostWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action" as const,
        options: [
          {
            value: "calculate_draft",
            label: "lateChargeActions.calculate_draft" as const,
          },
          {
            value: "approve_draft",
            label: "lateChargeActions.approve_draft" as const,
          },
          {
            value: "waive_draft",
            label: "lateChargeActions.waive_draft" as const,
          },
        ],
        schema: z.enum(LATE_CHARGE_ACTIONS).default("calculate_draft"),
      }),
      invoiceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.invoiceId" as const,
        schema: z.uuid().nullable().optional(),
        listEndpoint: async () =>
          (await import("@/payment/invoice/list/definition")).default.GET,
        labelField: "invoiceNumber",
      }),
      draftId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.draftId" as const,
        schema: z.uuid().nullable().optional(),
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.asOfDate" as const,
        schema: z.iso.date().nullable().optional(),
      }),
      regime: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.regime" as const,
        options: [
          {
            value: "STATUTORY_B2B_DRAFT",
            label: "lateChargeRegime.STATUTORY_B2B_DRAFT" as const,
          },
          {
            value: "CONTRACTUAL_PERCENT",
            label: "lateChargeRegime.CONTRACTUAL_PERCENT" as const,
          },
          {
            value: "CONTRACTUAL_FIXED",
            label: "lateChargeRegime.CONTRACTUAL_FIXED" as const,
          },
        ],
        schema: z.enum(LATE_CHARGE_REGIMES).default("STATUTORY_B2B_DRAFT"),
      }),
      annualInterestRatePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.annualInterestRatePercent" as const,
        schema: z.string().trim().default("11.150"),
      }),
      dayCountBasis: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.dayCountBasis" as const,
        schema: z.coerce
          .number()
          .int()
          .refine((v) => v === 360 || v === 365 || v === 366)
          .default(DEFAULT_DAY_COUNT_BASIS),
      }),
      flatRecoveryAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.flatRecoveryAmount" as const,
        schema: z.string().nullable().optional(),
      }),
      contractualPenaltyPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.contractualPenaltyPercent" as const,
        schema: z.string().nullable().optional(),
      }),
      contractualPenaltyFixed: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.contractualPenaltyFixed" as const,
        schema: z.string().nullable().optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note" as const,
        schema: z.string().max(1500).nullable().optional(),
      }),
      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.saved" as const,
        schema: z.boolean(),
      }),
      actionPerformed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.action" as const,
        schema: z.enum(LATE_CHARGE_ACTIONS),
      }),
      resultDraftId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.draftId" as const,
        schema: z.uuid(),
      }),
      draftStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(LATE_CHARGE_DRAFT_STATUSES),
      }),
      resultInvoiceId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.invoiceId" as const,
        schema: z.uuid(),
      }),
      calculatedAsOfDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.asOfDate" as const,
        schema: z.string(),
      }),
      daysOverdue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.daysOverdue" as const,
        schema: z.number().int().positive(),
      }),
      principalAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.principalAmount" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      calculatedRegime: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.regime" as const,
        schema: z.enum(LATE_CHARGE_REGIMES),
      }),
      appliedAnnualRatePercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.annualInterestRatePercent" as const,
        schema: z.string(),
      }),
      appliedDayCountBasis: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dayCountBasis" as const,
        schema: z.number().int(),
      }),
      interestAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.interestAmount" as const,
        schema: z.string(),
      }),
      appliedFlatRecoveryAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.flatRecoveryAmount" as const,
        schema: z.string(),
      }),
      contractualPenaltyAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contractualPenaltyAmount" as const,
        schema: z.string(),
      }),
      totalChargeAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalChargeAmount" as const,
        schema: z.string(),
      }),
      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.disclaimer" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        action: "calculate_draft",
        invoiceId: "00000000-0000-4000-8000-000000000002",
        asOfDate: "2026-07-01",
        regime: "STATUTORY_B2B_DRAFT",
        annualInterestRatePercent: "11.150",
        dayCountBasis: 365,
        flatRecoveryAmount: "40.00",
      },
    },
    responses: {
      default: {
        saved: true,
        actionPerformed: "calculate_draft",
        resultDraftId: "00000000-0000-4000-8000-000000000003",
        draftStatus: "DRAFT",
        resultInvoiceId: "00000000-0000-4000-8000-000000000002",
        calculatedAsOfDate: "2026-07-01",
        daysOverdue: 30,
        principalAmount: "1000.00",
        currency: "EUR",
        calculatedRegime: "STATUTORY_B2B_DRAFT",
        appliedAnnualRatePercent: "11.150",
        appliedDayCountBasis: 365,
        interestAmount: "9.16",
        appliedFlatRecoveryAmount: "40.00",
        contractualPenaltyAmount: "0.00",
        totalChargeAmount: "49.16",
        disclaimer:
          "Draft late-payment interest and penalty calculation using configured rates. Verify the statutory rate, B2B applicability, and contract terms with your accountant or legal adviser before issuing a charge.",
      },
    },
  },
  successTypes: {
    title: "lateCharges.saveSuccess" as const,
    description: "lateCharges.saveDescription" as const,
  },
});

export type LateChargesGetRequest = typeof GET.types.RequestOutput;
export type LateChargesDashboardResponse = typeof GET.types.ResponseOutput;
export type LateChargesGetResponse = Omit<LateChargesDashboardResponse, "view">;
export type LateChargesPostRequest = typeof POST.types.RequestOutput;
export type LateChargesPostResponse = typeof POST.types.ResponseOutput;

export default { GET, POST };
