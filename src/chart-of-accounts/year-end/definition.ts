import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  accountRows,
  optionalReceiptField,
  planRows,
  receiptField,
  summaryField,
} from "./fields";
import { scopedTranslation } from "./i18n";
import {
  blockerCodes,
  closeStepSchema,
  evidenceReference,
  makeCloseChecklist,
  taxAmount,
} from "./model";

const PreviewWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.YearEndPreviewWidget })),
);
const ConfirmWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.YearEndConfirmWidget })),
);

const companyId = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  includeInCacheKey: true,
  label: "company",
  schema: z.uuid(),
  listEndpoint: async () =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
});

export const yearSchema = z.coerce.number<number>().int().min(1901).max(9998);

const yearField = {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.INT,
  includeInCacheKey: true,
  label: "year",
  description: "yearHelp",
} as const;

const year = requestField(scopedTranslation, {
  ...yearField,
  schema: yearSchema,
});

const previewYear = requestField(scopedTranslation, {
  ...yearField,
  schema: yearSchema.optional(),
});

type TranslationKey = (typeof scopedTranslation)["ScopedTranslationKey"];
type EvidenceField = {
  type: WidgetType.FORM_FIELD;
  fieldType: FieldDataType.TEXT;
  label: TranslationKey;
  description: TranslationKey;
  schema: typeof evidenceReference;
  usage: { request: "data"; response?: never };
  schemaType: "primitive";
};

const reference = (
  label: TranslationKey,
  description: TranslationKey,
): EvidenceField =>
  requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label,
    description,
    schema: evidenceReference,
  });

const errorTypes = {
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized",
    description: "errors.unauthorized",
  },
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation",
    description: "errors.validation",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown",
    description: "errors.unknown",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict",
    description: "errors.conflict",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network",
    description: "errors.network",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound",
    description: "errors.notFound",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsaved",
    description: "errors.unsaved",
  },
} as const;

const path = ["chart-of-accounts", "year-end"] as const;
const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;
const companyExample = "00000000-0000-4000-8000-000000000001";
const referenceExample = {
  eligibility: "FY25/ENTITY",
  reconciliation: "FY25/GL-RECON",
  fx: "FY25/FX",
  depreciation: "FY25/ASSETS",
  provisions: "FY25/ACCRUALS",
  stocktake: "FY25/INVENTORY",
  tax: "FY25/TAX",
  assessedTax: "0.0000",
};

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path,
  aliases: ["coa-year-end"],
  ui: { kind: "report", scope: "company" },
  allowedRoles,
  title: "title",
  titleShort: "title",
  description: "description",
  category: "accounting",
  subCategory: "Ledger",
  icon: "scale",
  tags: ["tag"],
  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: PreviewWidget,
    children: {
      companyId,
      year: previewYear,
      companyScope: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "company",
        schema: z.uuid(),
      }),
      yearScope: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "year",
        schema: z.number().int(),
      }),
      fiscalYears: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "range",
        schema: z
          .array(
            z.object({
              year: z.number().int(),
              from: z.iso.date(),
              through: z.iso.date(),
            }),
          )
          .optional(),
      }),
      summary: summaryField,
      accounts: accountRows,
      plan: planRows,
      blockers: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: responseField(scopedTranslation, {
          type: WidgetType.TEXT,
          label: "blocked",
          schema: z.enum(blockerCodes),
        }),
      }),
      checklist: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "blocked",
        schema: z.array(closeStepSchema),
      }),
      openingPeriodId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "nextFrom",
        schema: z.uuid().optional(),
        hidden: true,
      }),
      missingAccounts: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: responseField(scopedTranslation, {
          type: WidgetType.TEXT,
          label: "missingAccounts",
          schema: z.string(),
        }),
      }),
      previewToken: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "token",
        schema: z.string().nullable(),
      }),
      receipt: optionalReceiptField,
    },
  }),
  errorTypes,
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: { default: { companyId: companyExample, year: 2025 } },
    responses: {
      default: {
        companyScope: companyExample,
        yearScope: 2025,
        summary: {
          from: "2025-01-01",
          through: "2025-12-31",
          nextFrom: "2026-01-01",
          currency: "EUR",
          profile: null,
          debit: "0.0000",
          credit: "0.0000",
          difference: "0.0000",
          beforeTax: null,
          currentTax: null,
          result: "0.0000",
          retainedProfit: null,
          retainedLoss: null,
        },
        blockers: ["profile", "empty"],
        checklist: makeCloseChecklist(new Set(["profile", "empty"]), false),
        missingAccounts: [],
        accounts: [],
        plan: [],
        previewToken: null,
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path,
  aliases: ["coa-year-end-confirm"],
  ui: { kind: "action", scope: "company" },
  allowedRoles: [
    ...allowedRoles,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ] as const,
  requiresConfirmation: true,
  title: "confirmTitle",
  titleShort: "confirmTitle",
  description: "confirmDescription",
  category: "accounting",
  subCategory: "Ledger",
  icon: "lock",
  tags: ["tag"],
  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: ConfirmWidget,
    children: {
      companyId,
      year,
      previewToken: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "token",
        hidden: true,
        schema: z.string().regex(/^[a-f0-9]{64}$/u),
      }),
      eligibility: reference(
        "evidence.eligibility",
        "evidenceHelp.eligibility",
      ),
      reconciliation: reference(
        "evidence.reconciliation",
        "evidenceHelp.reconciliation",
      ),
      fx: reference("evidence.fx", "evidenceHelp.fx"),
      depreciation: reference(
        "evidence.depreciation",
        "evidenceHelp.depreciation",
      ),
      provisions: reference("evidence.provisions", "evidenceHelp.provisions"),
      stocktake: reference("evidence.stocktake", "evidenceHelp.stocktake"),
      tax: reference("evidence.tax", "evidenceHelp.tax"),
      assessedTax: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "assessedTax",
        description: "assessedTaxHelp",
        schema: taxAmount,
      }),
      confirm: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "confirm",
        schema: z.boolean().refine((value) => value),
      }),
      companyScope: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "company",
        schema: z.uuid(),
      }),
      yearScope: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "year",
        schema: z.number().int(),
      }),
      receipt: receiptField,
      replayed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "replayed",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "posted", description: "postedHelp" },
  examples: {
    requests: {
      default: {
        companyId: companyExample,
        year: 2025,
        previewToken: "a".repeat(64),
        ...referenceExample,
        confirm: true,
      },
    },
    responses: {
      default: {
        companyScope: companyExample,
        yearScope: 2025,
        receipt: {
          id: "00000000-0000-4000-8000-000000000002",
          postedAt: "2026-01-02T10:00:00.000Z",
          evidence: referenceExample,
          postings: [
            {
              stage: "opening",
              entryId: "00000000-0000-4000-8000-000000000003",
              entryNumber: "JE-2026-0001",
            },
          ],
        },
        replayed: false,
      },
    },
  },
});

export type YearEndPreviewRequest = typeof GET.types.RequestOutput;
export type YearEndPreviewResponse = typeof GET.types.ResponseOutput;
export type YearEndConfirmRequest = typeof POST.types.RequestOutput;
export type YearEndConfirmResponse = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
