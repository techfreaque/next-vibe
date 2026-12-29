import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { VAT_PERIOD_PATTERN } from "../../vat-return/period";
import {
  FilingKind,
  FilingKindDB,
  FilingKindOptions,
  FilingMode,
  FilingModeDB,
  FilingModeOptions,
  FilingRelationDB,
  FilingSource,
  FilingSourceDB,
  FilingStatus,
  FilingStatusDB,
  FilingStatusOptions,
} from "../enum";
import { type FilingKey, scopedTranslation } from "../i18n";
import { MAX_FILING_BASE64_LENGTH, MAX_FILING_FILE_BYTES } from "./limits";

export const filingRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;
export const operatorRoles = [
  ...filingRoles,
  UserRole.AI_TOOL_OFF,
  UserRole.MCP_OFF,
  UserRole.SKILL_OFF,
] as const;

export const filingErrors = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.invalid",
    description: "errors.invalid",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.missing",
    description: "errors.missing",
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
    title: "errors.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsaved",
    description: "errors.unsaved",
  },
} as const;

export const companyField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  listEndpoint: async () =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
  label: "fields.company",
  schema: z.uuid(),
  includeInCacheKey: true,
});

export const filingIdField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  listEndpoint: async () => (await import("../definition")).default.GET,
  labelField: "name",
  label: "fields.filing",
  schema: z.uuid(),
  includeInCacheKey: true,
});

const fileSchema = z.string().min(1).max(MAX_FILING_BASE64_LENGTH).nullish();

export function fileField<TKey extends FilingKey>(
  label: TKey,
): {
  type: WidgetType.FORM_FIELD;
  fieldType: FieldDataType.FILE;
  label: TKey;
  accept: string;
  maxSize: number;
  schema: typeof fileSchema;
  schemaType: "primitive";
  usage: { request: "data"; response?: never };
} {
  return requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.FILE,
    label,
    accept: ".xml,.pdf,application/xml,text/xml,application/pdf",
    maxSize: MAX_FILING_FILE_BYTES,
    schema: fileSchema,
  });
}

export function responseText<TKey extends FilingKey, TSchema extends z.ZodType>(
  label: TKey,
  schema: TSchema,
): {
  type: WidgetType.TEXT;
  label: TKey;
  schema: TSchema;
  schemaType: "primitive";
  usage: { response: true };
} {
  return responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label,
    schema,
  });
}

export const originalFields = {
  filename: responseText("fields.original", z.string()),
  mimeType: responseText("fields.mediaType", z.string()),
  sha256: responseText("fields.sha256", z.string()),
  contents: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.original",
    schema: z.string(),
    hidden: true,
  }),
};

export const exampleCompany = "00000000-0000-4000-8000-000000000001";
export const exampleFiling = "00000000-0000-4000-8000-000000000002";

export const periodSchema = z
  .string()
  .regex(VAT_PERIOD_PATTERN)
  .regex(/^[1-9]\d{3}/u);
export const sha256Schema = z.string().regex(/^[0-9a-f]{64}$/u);

/** Everything the register keeps about one filing. */
export const historyFields = {
  id: responseText("fields.filing", z.uuid()),
  companyId: responseText("fields.company", z.uuid()),
  country: responseText("fields.country", z.string()),
  /** Kind and period as people say them, in the viewer's language. */
  name: responseText("record.title", z.string()),
  kind: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    text: "fields.kind",
    options: [...FilingKindOptions],
    schema: z.enum(FilingKindDB),
  }),
  mode: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    text: "fields.mode",
    options: [...FilingModeOptions],
    schema: z.enum(FilingModeDB),
  }),
  status: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    text: "fields.status",
    options: [...FilingStatusOptions],
    schema: z.enum(FilingStatusDB),
  }),
  source: responseText("fields.source", z.enum(FilingSourceDB)),
  period: responseText("fields.period", periodSchema.nullable()),
  periodFrom: responseText("fields.from", z.iso.date()),
  periodTo: responseText("fields.to", z.iso.date()),
  formCode: responseText("fields.form", z.string()),
  formVariant: responseText("fields.form", z.string().nullable()),
  formValidFrom: responseText("fields.formFrom", z.iso.date().nullable()),
  formValidTo: responseText("fields.formTo", z.iso.date().nullable()),
  formUrl: responseText("actions.form", z.url().nullable()),
  portalName: responseText("actions.portal", z.string().nullable()),
  portalUrl: responseText("actions.portal", z.url().nullable()),
  portalGuide: responseText("actions.guide", z.url().nullable()),
  previousId: responseText("fields.previous", z.uuid().nullable()),
  relation: responseText(
    "fields.relation",
    z.enum(FilingRelationDB).nullable(),
  ),
  artifactName: responseText("fields.artifact", z.string()),
  artifactSha256: responseText("fields.sha256", sha256Schema),
  createdAt: responseText("fields.created", z.iso.datetime()),
  createdBy: responseText("fields.operator", z.uuid()),
  createdPlatform: responseText("fields.platform", z.string()),
  downloadedAt: responseText("fields.downloaded", z.iso.datetime().nullable()),
  downloadedBy: responseText("fields.operator", z.uuid().nullable()),
  downloadedPlatform: responseText("fields.platform", z.string().nullable()),
  resolvedAt: responseText("fields.resolved", z.iso.datetime().nullable()),
  resolvedBy: responseText("fields.operator", z.uuid().nullable()),
  resolvedPlatform: responseText("fields.platform", z.string().nullable()),
  sandboxReference: responseText("fields.simulation", z.string().nullable()),
  receiptReference: responseText("fields.reference", z.string().nullable()),
  receiptIssuer: responseText("fields.issuer", z.string().nullable()),
  submittedOn: responseText("fields.submitted", z.iso.date().nullable()),
  acknowledgedOn: responseText("fields.acknowledged", z.iso.date().nullable()),
  receiptName: responseText("fields.receipt", z.string().nullable()),
  receiptSha256: responseText("fields.sha256", sha256Schema.nullable()),
  successorId: responseText("fields.successor", z.uuid().nullable()),
};

export const exampleHistory = {
  id: exampleFiling,
  companyId: exampleCompany,
  country: "SK",
  name: "VAT control statement March 2026",
  kind: FilingKind.CONTROL,
  mode: FilingMode.MANUAL,
  status: FilingStatus.DRAFT,
  source: FilingSource.REPORT,
  period: "2026-03",
  periodFrom: "2026-03-01",
  periodTo: "2026-03-31",
  formCode: "KVDPHv25",
  formVariant: "R",
  formValidFrom: "2025-01-01",
  formValidTo: null,
  formUrl:
    "https://pfseform.financnasprava.sk/Formulare/eFormVzor/DP/form.607.html",
  portalName: "Finančná správa",
  portalUrl: null,
  portalGuide: null,
  previousId: null,
  relation: null,
  artifactName: "KVDPH_2026-03.xml",
  artifactSha256: "a".repeat(64),
  createdAt: "2026-04-04T10:00:00.000Z",
  createdBy: exampleCompany,
  createdPlatform: "next-api",
  downloadedAt: null,
  downloadedBy: null,
  downloadedPlatform: null,
  resolvedAt: null,
  resolvedBy: null,
  resolvedPlatform: null,
  sandboxReference: null,
  receiptReference: null,
  receiptIssuer: null,
  submittedOn: null,
  acknowledgedOn: null,
  receiptName: null,
  receiptSha256: null,
  successorId: null,
};
