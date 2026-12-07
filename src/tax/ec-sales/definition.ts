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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { EC_SALES_ALIAS, EC_SALES_FILING_ALIAS } from "./constants";
import { svdphExampleXml } from "./fixtures/example";
import { scopedTranslation } from "./i18n";
import {
  defaultVatPeriod,
  ecAvailabilitySchema,
  ecGroupSchema,
  ecPeriodSchema,
  ecUnresolvedSchema,
  issuerVatIdSchema,
} from "./model";

const ReportWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EcSalesWidget })),
);
const FilingWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EcSalesFilingWidget })),
);

const companyId = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  listEndpoint: async () =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
  label: "company",
  schema: z.uuid(),
});

const errors = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation",
    description: "errors.validation",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized",
    description: "errors.unauthorized",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound",
    description: "errors.notFound",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict",
    description: "errors.conflict",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network",
    description: "errors.network",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown",
    description: "errors.unknown",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsaved",
    description: "errors.unsaved",
  },
} as const;

const roles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;
const exampleId = "00000000-0000-4000-8000-000000000001";
const exampleVatId = "SK2020317068";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["tax", "ec-sales"],
  aliases: [EC_SALES_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "tax",
  subCategory: "Tax Reports",
  tags: ["tags.tax", "tags.eu"],
  icon: "file-text",
  allowedRoles: roles,
  admin: { role: "destination" },
  ui: { kind: "report", scope: "company", job: "close-month" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, debounceMs: 300 },
  },
  fields: customWidgetObject({
    render: ReportWidget,
    usage: { request: "data", response: true },
    children: {
      companyId,
      period: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "period",
        description: "periodFormat",
        schema: ecPeriodSchema.default(() => defaultVatPeriod(new Date())),
      }),
      issuerVatId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "issuer",
        schema: issuerVatIdSchema.optional(),
      }),
      reportCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "company",
        schema: z.uuid(),
      }),
      companyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "company",
        schema: z.string(),
      }),
      country: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "jurisdiction",
        schema: z.string(),
      }),
      reportPeriod: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "period",
        schema: z.string(),
      }),
      from: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "period",
        schema: z.iso.date(),
      }),
      through: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "period",
        schema: z.iso.date(),
      }),
      filingIssuerVatId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "issuer",
        schema: z.string().nullable(),
      }),
      filteredIssuerVatId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "issuer",
        schema: z.string().nullable(),
      }),
      viesStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "vies",
        schema: z.literal("unverified"),
      }),
      canFile: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "filing.title",
        schema: z.boolean(),
      }),
      availability: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "filing.title",
        schema: ecAvailabilitySchema,
      }),
      groups: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "groups",
        schema: z.array(ecGroupSchema),
      }),
      unresolved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "unresolved",
        schema: z.array(ecUnresolvedSchema),
      }),
    },
  }),
  errorTypes: errors,
  successTypes: { title: "loaded", description: "description" },
  examples: {
    requests: { default: { companyId: exampleId, period: "2026-10" } },
    responses: {
      default: {
        reportCompanyId: exampleId,
        companyName: "Example s.r.o.",
        country: "SK",
        reportPeriod: "2026-10",
        from: "2026-10-01",
        through: "2026-10-31",
        filingIssuerVatId: exampleVatId,
        filteredIssuerVatId: null,
        viesStatus: "unverified",
        canFile: true,
        availability: "review",
        groups: [
          {
            issuerVatId: exampleVatId,
            recipientVatId: "DE123456789",
            category: "goods",
            currency: "EUR",
            amount: 125.51,
            documents: [
              {
                invoiceId: "00000000-0000-4000-8000-000000000002",
                invoiceNumber: "INV-000042",
                date: "2026-10-20",
                originalInvoiceId: null,
              },
            ],
          },
        ],
        unresolved: [],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["tax", "ec-sales"],
  aliases: [EC_SALES_FILING_ALIAS],
  title: "filing.title",
  titleShort: "filing.title",
  description: "filing.description",
  category: "tax",
  subCategory: "Tax Reports",
  tags: ["tags.tax", "tags.eu"],
  icon: "download",
  allowedRoles: [
    ...roles,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  fields: customWidgetObject({
    render: FilingWidget,
    usage: { request: "data", response: true },
    children: {
      companyId,
      period: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "period",
        description: "periodFormat",
        schema: ecPeriodSchema,
      }),
      issuerVatId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "issuer",
        schema: issuerVatIdSchema.refine((value) => value.length > 0),
      }),
      workpaperReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "filing.reference",
        schema: z.string().trim().min(1).max(120),
      }),
      reviewed: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "filing.confirm",
        description: "filing.checklist",
        schema: z.boolean().default(false),
      }),
      xml: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "filing.download",
        schema: z.string(),
      }),
      fileName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "filing.download",
        schema: z.string(),
      }),
      schemaVersion: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "filing.title",
        schema: z.literal("SVDPHv20"),
      }),
    },
  }),
  errorTypes: errors,
  successTypes: { title: "filing.ready", description: "filing.ready" },
  examples: {
    requests: {
      default: {
        companyId: exampleId,
        period: "2026-10",
        issuerVatId: exampleVatId,
        workpaperReference: "SV-2026-10",
        reviewed: true,
      },
    },
    responses: {
      default: {
        xml: svdphExampleXml,
        fileName: "SVDPHv20_2026-10.xml",
        schemaVersion: "SVDPHv20",
      },
    },
  },
});

export type EcReportRequest = typeof GET.types.RequestOutput;
export type EcReportResponse = typeof GET.types.ResponseOutput;
export type EcFilingRequest = typeof POST.types.RequestOutput;
export type EcFilingResponse = typeof POST.types.ResponseOutput;
export default { GET, POST } as const;
