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
  REMINDER_DELIVERY_STATUSES,
  REMINDER_STAGES,
  REMINDER_STOP_REASONS,
} from "../enum";
import { scopedTranslation } from "../i18n";

const InvoiceRemindersRunWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceRemindersRunWidget })),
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

const reminderRunStatusSchema = z.enum([
  ...REMINDER_DELIVERY_STATUSES,
  "preview",
  "skipped",
]);

const reminderRunItemSchema = z.object({
  companyId: z.uuid(),
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  recipientEmail: z.string().nullable(),
  dueDate: z.string(),
  daysOverdue: z.number().int(),
  openAmount: z.string(),
  currency: z.string(),
  stage: z.enum(REMINDER_STAGES),
  status: reminderRunStatusSchema,
  stopReason: z.enum(REMINDER_STOP_REASONS).nullable(),
  attemptCount: z.number().int().nonnegative(),
  paymentReference: z.string().nullable(),
  paymentUrl: z.string().nullable(),
  error: z.string().nullable(),
  message: z
    .object({
      subject: z.string(),
      text: z.string(),
      previewText: z.string().optional(),
      reviewToken: z.string(),
    })
    .optional(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "invoice", "reminders", "run"],
  aliases: ["invoice-reminders-run"],
  title: "run.title" as const,
  titleShort: "run.titleShort" as const,
  description: "run.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "bell" as const,
  tags: [
    "tags.payment" as const,
    "tags.invoice" as const,
    "tags.reminders" as const,
    "tags.dunning" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.CRON_ALLOWED,
  ] as const,
  options: {
    mutationOptions: {
      onSuccess: async (ctx) => {
        if (!ctx.requestData.companyId) {
          return;
        }
        const [{ apiClient }, policyDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../policy/definition"),
        ]);
        await apiClient.refetchEndpoint(policyDef.default.GET, ctx.logger, {
          requestData: { companyId: ctx.requestData.companyId },
        });
        // The sent reminder belongs in the invoice's history.
        if (ctx.requestData.invoiceId && !ctx.requestData.dryRun) {
          const invoiceDef = await import("../../[invoiceId]/get/definition");
          await apiClient.refetchEndpoint(invoiceDef.default.GET, ctx.logger, {
            urlPathParams: { invoiceId: ctx.requestData.invoiceId },
          });
        }
      },
    },
  },
  fields: customWidgetObject({
    render: InvoiceRemindersRunWidgetLazy,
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
      invoiceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        hidden: true,
        label: "fields.invoiceNumber",
        schema: z.uuid().optional(),
      }),
      invoiceIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        hidden: true,
        label: "run.title",
        schema: z.array(z.uuid()).min(1).max(500).optional(),
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.asOfDate" as const,
        schema: z.iso.date().optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.dryRun" as const,
        schema: z.boolean().default(true),
      }),
      approvedMessages: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "run.previewRun",
        hidden: true,
        schema: z
          .array(z.string().regex(/^[a-f0-9]{64}$/u))
          .min(1)
          .max(5000)
          .optional(),
      }),
      asOfDateResult: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.asOfDate" as const,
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
      sentCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sentCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      previewCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.previewCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      stoppedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.stoppedCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      failedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.failedCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      skippedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.skippedCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.items" as const,
        schema: z.array(reminderRunItemSchema),
      }),
    },
  }),
  errorTypes,
  examples: {
    requests: {
      default: {
        dryRun: true,
        asOfDate: "2026-10-25",
      },
    },
    responses: {
      default: {
        asOfDateResult: "2026-10-25",
        preview: true,
        processedCount: 0,
        sentCount: 0,
        previewCount: 0,
        stoppedCount: 0,
        failedCount: 0,
        skippedCount: 0,
        items: [],
      },
    },
  },
  successTypes: {
    title: "run.success" as const,
    description: "run.description" as const,
  },
});

export type InvoiceRemindersRunRequest = typeof POST.types.RequestOutput;
export type InvoiceRemindersRunResponse = typeof POST.types.ResponseOutput;

export default { POST };
