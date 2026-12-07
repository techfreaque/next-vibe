/**
 * Tax Obligation Calendar Endpoint Definition
 * GET /tax/calendar (alias: tax-calendar)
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
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { PROFILE_COUNTRIES } from "../compliance/profiles";
import { CompanyTaxRegime, CompanyTaxRegimeDB } from "../regime/enum";
import { scopedTranslation } from "./i18n";
import {
  DEFAULT_HORIZON_DAYS,
  MAX_HORIZON_DAYS,
  MIN_HORIZON_DAYS,
  OBLIGATION_KINDS,
  OBLIGATION_STATUSES,
  OBLIGATION_TOOL_ALIASES,
} from "./model";

const TaxCalendarWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaxCalendarWidget })),
);

export const TAX_CALENDAR_ALIAS = "tax-calendar" as const;

const obligationField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.id",
      schema: z.string(),
    }),
    kind: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.kind",
      schema: z.enum(OBLIGATION_KINDS),
    }),
    periodLabel: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.periodLabel",
      schema: z.string(),
    }),
    periodFrom: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.periodFrom",
      schema: z.iso.date(),
    }),
    periodTo: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.periodTo",
      schema: z.iso.date(),
    }),
    statutoryDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.statutoryDate",
      schema: z.iso.date(),
    }),
    dueDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.dueDate",
      schema: z.iso.date(),
    }),
    shiftedFromWeekend: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      text: "response.shiftedFromWeekend",
      schema: z.boolean(),
    }),
    daysUntilDue: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.daysUntilDue",
      schema: z.number().int(),
    }),
    status: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.status",
      schema: z.enum(OBLIGATION_STATUSES),
    }),
    filingId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.filingId",
      schema: z.uuid().nullable(),
    }),
    submittedAt: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.submittedAt",
      schema: z.iso.date().nullable(),
    }),
    receiptReference: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.receiptReference",
      schema: z.string().nullable(),
    }),
    toolAlias: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.toolAlias",
      schema: z.enum(OBLIGATION_TOOL_ALIASES),
    }),
    formCode: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.formCode",
      schema: z.string().nullable(),
    }),
    ruleNote: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.ruleNote",
      schema: z.string(),
    }),
  },
});

const summaryField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.total",
      schema: z.number().int().nonnegative(),
    }),
    overdueCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.overdueCount",
      schema: z.number().int().nonnegative(),
    }),
    dueSoonCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.dueSoonCount",
      schema: z.number().int().nonnegative(),
    }),
    upcomingCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.upcomingCount",
      schema: z.number().int().nonnegative(),
    }),
    preparedCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.preparedCount",
      schema: z.number().int().nonnegative(),
    }),
    filedCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.filedCount",
      schema: z.number().int().nonnegative(),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["tax", "calendar"],
  aliases: [TAX_CALENDAR_ALIAS],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  category: "tax",
  subCategory: "Tax Reports" as const,
  tags: ["tags.tax", "tags.calendar", "tags.compliance"],
  icon: "calendar",
  admin: { role: "destination" },
  ui: { kind: "report", scope: "company", job: "close-month" },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  options: {
    formOptions: { autoSubmit: true, debounceMs: 250 },
  },
  fields: customWidgetObject({
    render: TaxCalendarWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        includeInCacheKey: true,
        label: "companyId.label",
        description: "companyId.description",
        placeholder: "companyId.placeholder",
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        schema: z.uuid().optional(),
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "asOfDate.label",
        description: "asOfDate.description",
        placeholder: "asOfDate.placeholder",
        schema: z.iso.date().optional(),
      }),
      horizonDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "horizonDays.label",
        description: "horizonDays.description",
        placeholder: "horizonDays.placeholder",
        schema: z.coerce
          .number<number | string>()
          .int()
          .min(MIN_HORIZON_DAYS)
          .max(MAX_HORIZON_DAYS)
          .optional(),
      }),

      reportCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.company",
        schema: z.uuid(),
      }),
      reportCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.company",
        schema: z.string(),
      }),
      country: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.country",
        schema: z.enum(PROFILE_COUNTRIES),
      }),
      companyCountryRaw: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.country",
        schema: z.string().nullable(),
      }),
      taxRegime: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.taxRegime",
        schema: z.enum(CompanyTaxRegimeDB),
      }),
      asOfDateResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.asOfDate",
        schema: z.iso.date(),
      }),
      horizonDaysResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.horizonDays",
        schema: z.number().int(),
      }),
      windowFrom: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.windowFrom",
        schema: z.iso.date(),
      }),
      windowTo: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.windowTo",
        schema: z.iso.date(),
      }),
      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.disclaimer",
        schema: z.string(),
      }),
      summary: summaryField,
      obligations: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: obligationField,
      }),
    },
  }),
  errorTypes: {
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
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
  },
  successTypes: {
    title: "success.title",
    description: "success.description",
  },
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        asOfDate: "2026-04-15",
        horizonDays: DEFAULT_HORIZON_DAYS,
      },
    },
    responses: {
      default: {
        reportCompanyId: "00000000-0000-4000-8000-000000000001",
        reportCompanyName: "Example company",
        country: "SK",
        companyCountryRaw: "SK",
        taxRegime: CompanyTaxRegime.STANDARD,
        asOfDateResponse: "2026-04-15",
        horizonDaysResponse: DEFAULT_HORIZON_DAYS,
        windowFrom: "2026-03-16",
        windowTo: "2026-08-13",
        disclaimer:
          "Planning calendar based on standard statutory rules. Confirm entity-specific extensions, quarterly elections and public holidays with your accountant.",
        summary: {
          total: 1,
          overdueCount: 0,
          dueSoonCount: 1,
          upcomingCount: 0,
          preparedCount: 0,
          filedCount: 0,
        },
        obligations: [
          {
            id: "VAT_RETURN:2026-03",
            kind: "VAT_RETURN",
            periodLabel: "2026-03",
            periodFrom: "2026-03-01",
            periodTo: "2026-03-31",
            statutoryDate: "2026-04-25",
            dueDate: "2026-04-27",
            shiftedFromWeekend: true,
            daysUntilDue: 12,
            status: "DUE_SOON",
            filingId: null,
            submittedAt: null,
            receiptReference: null,
            toolAlias: "tax-vat-return",
            formCode: "DPHv25",
            ruleNote: "SK § 78 (25th following month)",
          },
        ],
      },
    },
  },
});

export type TaxCalendarRequestInput = typeof GET.types.RequestInput;
export type TaxCalendarRequestOutput = typeof GET.types.RequestOutput;
export type TaxCalendarResponseInput = typeof GET.types.ResponseInput;
export type TaxCalendarResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
