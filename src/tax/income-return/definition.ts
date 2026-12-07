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

import {
  ReturnKind,
  returnKindOptions,
  Taxpayer,
  taxpayerOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";
import {
  evidenceTextSchema,
  worksheetInputSchema,
  worksheetSchema,
} from "./model";

const widget = lazyWidget(() => import("./widget"));
const forbidden = {
  title: "errors.forbidden",
  description: "errors.forbidden",
} as const;
const invalid = {
  title: "errors.invalid",
  description: "errors.invalid",
} as const;
const server = {
  title: "errors.server",
  description: "errors.server",
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["tax", "income-return"],
  aliases: ["tax-income-return"],
  title: "title",
  titleShort: "title",
  description: "description",
  tags: ["title"],
  icon: "file-text",
  category: "tax",
  subCategory: "Tax Reports" as const,
  admin: { role: "destination" },
  ui: { kind: "report", scope: "company" },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: widget,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        label: "fields.company",
        schema: worksheetInputSchema.shape.companyId,
      }),
      year: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.year",
        schema: worksheetInputSchema.shape.year,
      }),
      taxpayer: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.taxpayer",
        schema: worksheetInputSchema.shape.taxpayer,
        options: taxpayerOptions,
      }),
      returnKind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.kind",
        schema: worksheetInputSchema.shape.returnKind,
        options: returnKindOptions,
      }),
      evidence: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "fields.evidence",
        description: "fields.evidenceHelp",
        rows: 10,
        schema: evidenceTextSchema,
      }),
      worksheet: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "worksheet",
        schema: worksheetSchema,
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: forbidden,
    [EndpointErrorTypes.FORBIDDEN]: forbidden,
    [EndpointErrorTypes.NOT_FOUND]: forbidden,
    [EndpointErrorTypes.VALIDATION_FAILED]: invalid,
    [EndpointErrorTypes.CONFLICT]: invalid,
    [EndpointErrorTypes.UNSAVED_CHANGES]: invalid,
    [EndpointErrorTypes.SERVER_ERROR]: server,
    [EndpointErrorTypes.NETWORK_ERROR]: server,
    [EndpointErrorTypes.UNKNOWN_ERROR]: server,
  },
  successTypes: { title: "worksheet", description: "description" },
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        year: 2025,
        taxpayer: Taxpayer.CORPORATION,
        returnKind: ReturnKind.ORIGINAL,
      },
    },
    responses: {
      default: {
        worksheet: {
          companyId: "00000000-0000-4000-8000-000000000001",
          companyName: "Example GmbH",
          country: "DE",
          year: 2025,
          from: "2025-01-01",
          through: "2025-12-31",
          taxpayer: Taxpayer.CORPORATION,
          returnKind: ReturnKind.ORIGINAL,
          form: null,
          formUrl: null,
          instructionsUrl: null,
          lines: [],
          blockers: ["unsupportedCountry"],
          filingXml: null,
        },
      },
    },
  },
});

export default { POST } as const;
