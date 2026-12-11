import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { assignmentSchema } from "../../../schema";
import {
  departmentPickerEndpoint,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_COUNT_ID,
  registerDateSchema,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import { scopedTranslation } from "../../i18n";

const AssetCountCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetCountCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "register", "counts", "create"],
  aliases: ["assets-count-create"],
  allowedRoles: registerRoles,
  title: "counts.create.title" as const,
  titleShort: "counts.create.titleShort" as const,
  description: "counts.create.description" as const,
  category: "assets",
  icon: "plus" as const,
  tags: ["tags.assets" as const, "tags.counts" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: AssetCountCreateWidgetLazy,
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
      countDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.countDate" as const,
        schema: registerDateSchema,
      }),
      scopeLocation: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.scopeLocation" as const,
        schema: assignmentSchema.optional(),
      }),
      scopeDepartmentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.scopeDepartmentId" as const,
        schema: z.uuid().optional(),
        listEndpoint: departmentPickerEndpoint,
        labelField: "name",
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.notes" as const,
        schema: z.string().trim().max(1000).optional(),
      }),

      countId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      countNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.countNumber" as const,
        schema: z.string(),
      }),
      lineCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lines" as const,
        schema: z.number().int().positive(),
      }),
    },
  }),
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "counts.create.success" as const,
    description: "counts.create.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: EXAMPLE_COMPANY_ID, countDate: "2026-12-31" },
    },
    responses: {
      default: {
        countId: EXAMPLE_COUNT_ID,
        countNumber: "AC-2026-001",
        lineCount: 12,
      },
    },
  },
});

export type AssetCountCreateRequest = typeof POST.types.RequestOutput;
export type AssetCountCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
