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
  assetPickerEndpoint,
  departmentPickerEndpoint,
  employeePickerEndpoint,
  EXAMPLE_ASSET_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_DEPARTMENT_ID,
  EXAMPLE_EMPLOYEE_ID,
  EXAMPLE_TRANSFER_ID,
  registerDateSchema,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import { scopedTranslation } from "../../i18n";

const AssetTransferCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetTransferCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "register", "transfers", "create"],
  aliases: ["assets-transfer"],
  allowedRoles: registerRoles,
  title: "transfers.create.title" as const,
  titleShort: "transfers.create.titleShort" as const,
  description: "transfers.create.description" as const,
  category: "assets",
  icon: "move" as const,
  tags: ["tags.assets" as const, "tags.transfers" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef, assetsDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
          import("../../../list/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(listDef.default.GET, logger),
          apiClient.refetchEndpointVariants(assetsDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: AssetTransferCreateWidgetLazy,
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
      assetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.assetId" as const,
        schema: z.uuid(),
        listEndpoint: assetPickerEndpoint,
        labelField: "name",
      }),
      transferDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.transferDate" as const,
        schema: registerDateSchema,
      }),
      toLocation: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.toLocation" as const,
        schema: assignmentSchema.optional(),
      }),
      toDepartmentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.toDepartmentId" as const,
        schema: z.uuid().optional(),
        listEndpoint: departmentPickerEndpoint,
        labelField: "name",
      }),
      toEmployeeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.toEmployeeId" as const,
        schema: z.uuid().optional(),
        listEndpoint: employeePickerEndpoint,
        labelField: "name",
      }),
      toResponsible: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.toResponsible" as const,
        description: "fields.toResponsibleHelp" as const,
        schema: assignmentSchema.optional(),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.reason" as const,
        schema: z.string().trim().min(1).max(500),
      }),

      transferId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      location: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.location" as const,
        schema: z.string(),
      }),
      responsiblePerson: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.responsiblePerson" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "transfers.create.success" as const,
    description: "transfers.create.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        assetId: EXAMPLE_ASSET_ID,
        transferDate: "2026-04-01",
        toLocation: "Warehouse",
        toDepartmentId: EXAMPLE_DEPARTMENT_ID,
        toEmployeeId: EXAMPLE_EMPLOYEE_ID,
        reason: "Moved to the logistics team",
      },
    },
    responses: {
      default: {
        transferId: EXAMPLE_TRANSFER_ID,
        location: "Warehouse",
        responsiblePerson: "Eva Horvath",
      },
    },
  },
});

export type AssetTransferCreateRequest = typeof POST.types.RequestOutput;
export type AssetTransferCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
