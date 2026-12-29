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

import { RecordMethod, RecordMethodDB, RecordMethodOptions } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  companyField,
  exampleCompany,
  referenceSchema,
  taxRecordErrors,
  taxRecordRoles,
  yearField,
} from "../shared/fields";
import { recordYearSchema } from "../shared/period";

const MethodForm = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  path: ["tax-records", "method"],
  aliases: ["tax-record-method"],
  method: Methods.POST,
  title: "method.title",
  titleShort: "method.title",
  description: "method.description",
  icon: "settings",
  category: "tax",
  tags: ["list.title"],
  allowedRoles: taxRecordRoles,
  admin: { role: "create" },
  ui: { canvas: "workspace", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { invalidateTaxRecords } = await import("../definition");
        await invalidateTaxRecords(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: MethodForm,
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      year: yearField,
      method: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.method",
        options: RecordMethodOptions,
        schema: z.enum(RecordMethodDB),
      }),
      eligibilityConfirmed: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "method.confirmEligibility",
        description: "method.eligibilityDetails",
        schema: z.boolean().default(false),
      }),
      eligibilityReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "method.eligibilityReference",
        schema: z.union([referenceSchema, z.literal("")]).optional(),
      }),
      workspaceMethod: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "fields.method",
        enumOptions: RecordMethodOptions,
        schema: z.enum(RecordMethodDB),
      }),
      yearApplied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.year",
        schema: recordYearSchema,
      }),
    },
  }),
  errorTypes: taxRecordErrors,
  successTypes: { title: "method.saved", description: "method.description" },
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        year: 2026,
        method: RecordMethod.ACTUAL,
        eligibilityConfirmed: false,
      },
    },
    responses: {
      default: { workspaceMethod: RecordMethod.ACTUAL, yearApplied: 2026 },
    },
  },
});
export type MethodRequest = typeof POST.types.RequestOutput;
export type MethodResponse = typeof POST.types.ResponseOutput;
export default { POST };
