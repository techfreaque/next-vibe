import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import type { EndpointLogger } from "next-vibe/logger/types";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import type { StringWidgetSchema } from "next-vibe/unified-ui/_shared/schema-constraints";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  objectOptionalField,
  requestField,
  responseArrayField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import filingRecord from "./[filingId]/definition";
import {
  FilingAction,
  FilingActionDB,
  FilingKind,
  FilingKindDB,
  FilingKindOptions,
  FilingMode,
  FilingModeDB,
  FilingModeOptions,
  FilingRelationDB,
  FilingRelationOptions,
  FilingStatus,
  FilingStatusDB,
  FilingStatusOptions,
} from "./enum";
import { type FilingKey, scopedTranslation } from "./i18n";
import {
  companyField,
  exampleCompany,
  exampleFiling,
  exampleHistory,
  fileField,
  filingErrors,
  filingIdField,
  filingRoles,
  historyFields,
  operatorRoles,
  originalFields,
  periodSchema,
  responseText,
  sha256Schema,
} from "./shared/fields";
import { FILING_PAGE_SIZE } from "./shared/limits";

const RegisterWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.FilingsWidget })),
);
const RegisterControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.FilingsControls })),
);
const DraftWidget = lazyWidget(() =>
  import("./draft-widget").then((m) => ({ default: m.FilingDraftWidget })),
);
const ActionWidget = lazyWidget(() =>
  import("./action-widget").then((m) => ({ default: m.FilingActionWidget })),
);

function inputText<TKey extends FilingKey, TSchema extends StringWidgetSchema>(
  label: TKey,
  schema: TSchema,
): {
  type: WidgetType.FORM_FIELD;
  fieldType: FieldDataType.TEXT;
  label: TKey;
  schema: TSchema;
  schemaType: "primitive";
  usage: { request: "data"; response?: never };
} {
  return requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label,
    schema,
  });
}

const periodField = inputText("fields.period", periodSchema.optional());
const dateText = z.iso.date().optional();
const referenceText = z.string().trim().min(1).max(160);

const registerFields = customWidgetObject({
  render: RegisterWidget,
  usage: { request: "data", response: true },
  children: {
    companyId: companyField,
    period: { ...periodField, includeInCacheKey: true },
    kind: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.kind",
      options: [...FilingKindOptions],
      schema: z.enum(FilingKindDB).optional(),
      includeInCacheKey: true,
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status",
      options: [...FilingStatusOptions],
      schema: z.enum(FilingStatusDB).optional(),
      includeInCacheKey: true,
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page",
      schema: z.coerce
        .number<number | string>()
        .int()
        .min(1)
        .max(100_000)
        .default(1),
      includeInCacheKey: true,
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page",
      schema: z.coerce
        .number<number | string>()
        .int()
        .min(1)
        .max(100)
        .default(FILING_PAGE_SIZE),
      includeInCacheKey: true,
    }),
    selectedCompanyId: responseText("fields.company", z.uuid()),
    selectedPeriod: responseText("fields.period", periodSchema.nullable()),
    supportsControl: responseText("kinds.control", z.boolean()),
    canOperate: responseText("fields.operator", z.boolean()),
    pageApplied: responseText("fields.page", z.number().int()),
    pageSizeApplied: responseText("fields.page", z.number().int()),
    total: responseText("list.total", z.number().int()),
    filings: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: historyFields,
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["tax", "filings"],
  aliases: ["tax-filings"],
  category: "tax",
  icon: "file-text",
  title: "list.title",
  titleShort: "list.title",
  description: "list.description",
  tags: ["list.title"],
  allowedRoles: filingRoles,
  admin: { role: "destination" },
  ui: {
    kind: "collection",
    recordOf: "statutory-filing",
    scope: "company",
    view: {
      rows: "filings",
      identity: "id",
      title: "name",
      presentation: { priority: ["status", "createdAt", "formCode"] },
      columns: [
        "name",
        "formCode",
        "mode",
        "periodFrom",
        "periodTo",
        "createdAt",
        "status",
      ],
      filters: ["status", "kind"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "pageApplied",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      empty: { title: "list.empty", hint: "list.description" },
      controls: RegisterControls,
      open: resourceViewRef(registerFields, "filings", filingRecord.GET, {
        urlPathParams: { filingId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },
  fields: registerFields,
  errorTypes: filingErrors,
  successTypes: { title: "list.title", description: "list.description" },
  examples: {
    requests: { default: { companyId: exampleCompany, period: "2026-03" } },
    responses: {
      default: {
        selectedCompanyId: exampleCompany,
        selectedPeriod: "2026-03",
        supportsControl: true,
        canOperate: true,
        pageApplied: 1,
        pageSizeApplied: FILING_PAGE_SIZE,
        total: 1,
        filings: [exampleHistory],
      },
    },
  },
});

async function invalidateRegister(logger: EndpointLogger): Promise<void> {
  const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
  await Promise.all([
    apiClient.refetchEndpointVariants(GET, logger),
    apiClient.refetchEndpointVariants(filingRecord.GET, logger),
  ]);
}

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["tax", "filings"],
  aliases: ["tax-filing-draft"],
  category: "tax",
  icon: "plus",
  title: "draft.title",
  titleShort: "draft.title",
  description: "draft.description",
  tags: ["list.title"],
  allowedRoles: operatorRoles,
  admin: { role: "create" },
  ui: { canvas: "workspace", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: { onSuccess: ({ logger }) => invalidateRegister(logger) },
  },
  fields: customWidgetObject({
    render: DraftWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.kind",
        schema: z.enum(FilingKindDB),
        options: FilingKindOptions,
      }),
      mode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.mode",
        schema: z.enum(FilingModeDB).default(FilingMode.MANUAL),
        options: FilingModeOptions,
      }),
      period: periodField,
      periodFrom: inputText("fields.from", dateText),
      periodTo: inputText("fields.to", dateText),
      formCode: inputText(
        "fields.form",
        z.string().trim().min(1).max(72).optional(),
      ),
      artifact: fileField("fields.artifact"),
      previousId: inputText("fields.previous", z.uuid().optional()),
      relation: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.relation",
        schema: z.enum(FilingRelationDB).optional(),
        options: FilingRelationOptions,
      }),
      filingId: responseText("fields.filing", z.uuid()),
      state: responseText("fields.status", z.enum(FilingStatusDB)),
    },
  }),
  errorTypes: filingErrors,
  successTypes: { title: "draft.saved", description: "draft.saved" },
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        kind: FilingKind.CONTROL,
        mode: FilingMode.MANUAL,
        period: "2026-03",
      },
    },
    responses: {
      default: { filingId: exampleFiling, state: FilingStatus.DRAFT },
    },
  },
});

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["tax", "filings"],
  aliases: ["tax-filing-action"],
  category: "tax",
  icon: "file-text",
  title: "actions.title",
  titleShort: "actions.title",
  description: "actions.description",
  tags: ["list.title"],
  allowedRoles: operatorRoles,
  ui: { canvas: "workspace", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: { onSuccess: ({ logger }) => invalidateRegister(logger) },
  },
  fields: customWidgetObject({
    render: ActionWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      filingId: filingIdField,
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "actions.title",
        schema: z.enum(FilingActionDB),
        options: FilingActionDB.map((value) => ({ value, label: value })),
      }),
      artifactSha256: inputText("fields.sha256", sha256Schema.optional()),
      receiptIssuer: inputText("fields.issuer", referenceText.optional()),
      receiptReference: inputText("fields.reference", referenceText.optional()),
      submittedOn: inputText("fields.submitted", dateText),
      acknowledgedOn: inputText("fields.acknowledged", dateText),
      receipt: fileField("fields.receipt"),
      positiveReceipt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "actions.attest",
        schema: z.boolean().optional(),
      }),
      state: responseText("fields.status", z.enum(FilingStatusDB)),
      sandboxReference: responseText(
        "fields.simulation",
        z.string().nullable(),
      ),
      original: objectOptionalField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: originalFields,
      }),
    },
  }),
  errorTypes: filingErrors,
  successTypes: { title: "actions.saved", description: "actions.saved" },
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        filingId: exampleFiling,
        action: FilingAction.SIMULATE,
      },
    },
    responses: {
      default: {
        state: FilingStatus.SIMULATED,
        sandboxReference: `sandbox-${"a".repeat(64)}`,
      },
    },
  },
});

export type FilingsReadInput = typeof GET.types.RequestOutput;
export type FilingsReadOutput = typeof GET.types.ResponseOutput;
export type FilingDraftInput = typeof POST.types.RequestOutput;
export type FilingDraftOutput = typeof POST.types.ResponseOutput;
export type FilingActionInput = typeof PATCH.types.RequestOutput;
export type FilingActionOutput = typeof PATCH.types.ResponseOutput;
export default { GET, POST, PATCH };
