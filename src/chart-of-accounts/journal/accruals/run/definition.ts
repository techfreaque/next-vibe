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

import {
  ACCRUAL_RUN_OUTCOMES,
  ACCRUAL_SCHEDULE_KINDS,
  YEAR_MONTH_REGEX,
} from "../enum";
import { scopedTranslation } from "../i18n";

const AccrualsRunWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AccrualsRunWidget })),
);

const errorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

const accrualRunItemSchema = z.object({
  companyId: z.uuid(),
  scheduleId: z.uuid(),
  scheduleNumber: z.string(),
  scheduleName: z.string(),
  kind: z.enum(ACCRUAL_SCHEDULE_KINDS),
  installmentId: z.uuid(),
  installmentIndex: z.number().int().min(1),
  periodMonth: z.string(),
  postingDate: z.string(),
  amount: z.string(),
  currency: z.string(),
  outcome: z.enum(ACCRUAL_RUN_OUTCOMES),
  journalEntryId: z.uuid().nullable(),
  journalEntryNumber: z.string().nullable(),
  error: z.string().nullable(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "journal", "accruals", "run"],
  aliases: ["coa-journal-accruals-run"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.CRON_ALLOWED,
  ] as const,
  title: "run.title" as const,
  titleShort: "run.titleShort" as const,
  description: "run.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "play" as const,
  tags: [
    "tags.journal" as const,
    "tags.accruals" as const,
    "tags.recurring" as const,
  ],
  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef, recordDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
          import("../[scheduleId]/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(listDef.default.GET, logger),
          apiClient.refetchEndpointVariants(recordDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: AccrualsRunWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      scheduleId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.scheduleId" as const,
        schema: z.uuid().optional(),
      }),
      asOfMonth: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.asOfMonth" as const,
        placeholder: "placeholders.asOfMonth" as const,
        schema: z.string().regex(YEAR_MONTH_REGEX).optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.dryRun" as const,
        schema: z.boolean().default(true),
      }),
      asOfMonthResult: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.asOfMonth" as const,
        schema: z.string(),
      }),
      preview: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dryRun" as const,
        schema: z.boolean(),
      }),
      processedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.processedCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      postedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.postedCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      previewCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.previewCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      skippedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.skippedCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      failedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.failedCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      completedScheduleCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.completedScheduleCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.items" as const,
        schema: z.array(accrualRunItemSchema),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "run.success" as const,
    description: "run.description" as const,
  },
  examples: {
    requests: {
      default: {
        dryRun: true,
        asOfMonth: "2026-03",
      },
    },
    responses: {
      default: {
        asOfMonthResult: "2026-03",
        preview: true,
        processedCount: 0,
        postedCount: 0,
        previewCount: 0,
        skippedCount: 0,
        failedCount: 0,
        completedScheduleCount: 0,
        items: [],
      },
    },
  },
});

export type AccrualsRunRequest = typeof POST.types.RequestOutput;
export type AccrualsRunResponse = typeof POST.types.ResponseOutput;

export default { POST };
