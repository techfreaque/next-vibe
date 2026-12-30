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
  REMINDER_HOLD_REASONS,
  REMINDER_STAGES,
  REMINDER_STOP_REASONS,
} from "../enum";
import { scopedTranslation } from "../i18n";

const InvoiceReminderPolicyGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.InvoiceReminderPolicyGetWidget,
  })),
);

const InvoiceReminderPolicyFormLazy = lazyWidget(() =>
  import("./form").then((m) => ({
    default: m.InvoiceReminderPolicyForm,
  })),
);

export const REMINDER_POLICY_ACTIONS = [
  "save_policy",
  "upsert_customer_override",
  "delete_customer_override",
  "set_hold",
  "release_hold",
] as const;

export type ReminderPolicyAction = (typeof REMINDER_POLICY_ACTIONS)[number];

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

const companyPolicySchema = z.object({
  enabled: z.boolean(),
  excluded: z.boolean(),
  preDueDays: z.number().int().nullable(),
  stage1Days: z.number().int(),
  stage2Days: z.number().int(),
  stage3Days: z.number().int(),
  customStage1Text: z.string().nullable(),
  customStage2Text: z.string().nullable(),
  customStage3Text: z.string().nullable(),
  updatedAt: z.string().nullable(),
});

const customerOverrideSchema = z.object({
  id: z.uuid(),
  customerEmail: z.string(),
  enabled: z.boolean(),
  excluded: z.boolean(),
  preDueDays: z.number().int().nullable(),
  stage1Days: z.number().int(),
  stage2Days: z.number().int(),
  stage3Days: z.number().int(),
  customStage1Text: z.string().nullable(),
  customStage2Text: z.string().nullable(),
  customStage3Text: z.string().nullable(),
  updatedAt: z.string(),
});

const holdItemSchema = z.object({
  id: z.uuid(),
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  reason: z.enum(REMINDER_HOLD_REASONS),
  note: z.string().nullable(),
  createdAt: z.string(),
  releasedAt: z.string().nullable(),
});

const deliveryHistoryItemSchema = z.object({
  id: z.uuid(),
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  stage: z.enum(REMINDER_STAGES),
  status: z.enum(REMINDER_DELIVERY_STATUSES),
  stopReason: z.enum(REMINDER_STOP_REASONS).nullable(),
  recipientEmail: z.string().nullable(),
  openAmount: z.string(),
  currency: z.string(),
  paymentReference: z.string().nullable(),
  paymentUrl: z.string().nullable(),
  attemptCount: z.number().int().nonnegative(),
  lastError: z.string().nullable(),
  scheduledForDate: z.string(),
  sentAt: z.string().nullable(),
  createdAt: z.string(),
});

const upcomingPreviewItemSchema = z.object({
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  recipientEmail: z.string().nullable(),
  dueDate: z.string(),
  daysOverdue: z.number().int(),
  openAmount: z.string(),
  currency: z.string(),
  stage: z.enum(REMINDER_STAGES),
  status: z.enum([...REMINDER_DELIVERY_STATUSES, "preview", "skipped"]),
  stopReason: z.enum(REMINDER_STOP_REASONS).nullable(),
});

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "invoice", "reminders", "policy"],
  aliases: ["invoice-reminder-policy"],
  title: "policy.title" as const,
  titleShort: "policy.titleShort" as const,
  description: "policy.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "bell" as const,
  tags: [
    "tags.payment" as const,
    "tags.invoice" as const,
    "tags.reminders" as const,
    "tags.dunning" as const,
  ],
  allowedRoles,
  fields: customWidgetObject({
    render: InvoiceReminderPolicyGetWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.asOfDate" as const,
        includeInCacheKey: true,
        schema: z.iso.date().optional(),
      }),
      selectedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        schema: z.uuid(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.canManage" as const,
        schema: z.boolean(),
      }),
      policy: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.policy" as const,
        schema: companyPolicySchema,
      }),
      customerOverrides: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.customerOverrides" as const,
        schema: z.array(customerOverrideSchema),
      }),
      holds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.holds" as const,
        schema: z.array(holdItemSchema),
      }),
      recentDeliveries: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.recentDeliveries" as const,
        schema: z.array(deliveryHistoryItemSchema),
      }),
      upcomingPreview: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.upcomingPreview" as const,
        schema: z.array(upcomingPreviewItemSchema),
      }),
    },
  }),
  errorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
      },
    },
    responses: {
      default: {
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        canManage: true,
        policy: {
          enabled: false,
          excluded: false,
          preDueDays: null,
          stage1Days: 7,
          stage2Days: 14,
          stage3Days: 30,
          customStage1Text: null,
          customStage2Text: null,
          customStage3Text: null,
          updatedAt: null,
        },
        customerOverrides: [],
        holds: [],
        recentDeliveries: [],
        upcomingPreview: [],
      },
    },
  },
  successTypes: {
    title: "policy.loadSuccess" as const,
    description: "policy.description" as const,
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "invoice", "reminders", "policy"],
  aliases: ["invoice-reminder-policy-save"],
  title: "policy.saveTitle" as const,
  titleShort: "policy.saveTitleShort" as const,
  description: "policy.saveDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "save" as const,
  tags: [
    "tags.payment" as const,
    "tags.invoice" as const,
    "tags.reminders" as const,
    "tags.dunning" as const,
  ],
  allowedRoles,
  options: {
    mutationOptions: {
      onSuccess: async (ctx) => {
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        await apiClient.refetchEndpoint(GET, ctx.logger, {
          requestData: { companyId: ctx.requestData.companyId },
        });
        if (
          ctx.requestData.invoiceId &&
          (ctx.requestData.action === "set_hold" ||
            ctx.requestData.action === "release_hold")
        ) {
          const { default: invoice } =
            await import("../../[invoiceId]/get/definition");
          await apiClient.refetchEndpoint(invoice.GET, ctx.logger, {
            urlPathParams: { invoiceId: ctx.requestData.invoiceId },
          });
        }
      },
    },
  },
  fields: customWidgetObject({
    render: InvoiceReminderPolicyFormLazy,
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
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action" as const,
        options: [
          { value: "save_policy", label: "actions.save_policy" as const },
          {
            value: "upsert_customer_override",
            label: "actions.upsert_customer_override" as const,
          },
          {
            value: "delete_customer_override",
            label: "actions.delete_customer_override" as const,
          },
          { value: "set_hold", label: "actions.set_hold" as const },
          { value: "release_hold", label: "actions.release_hold" as const },
        ],
        schema: z.enum(REMINDER_POLICY_ACTIONS).default("save_policy"),
      }),
      enabled: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.enabled" as const,
        schema: z.boolean().default(false),
      }),
      excluded: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.excluded" as const,
        schema: z.boolean().default(false),
      }),
      preDueDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.preDueDays" as const,
        schema: z.coerce.number().int().min(0).max(60).nullable().default(null),
      }),
      stage1Days: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.stage1Days" as const,
        schema: z.coerce.number().int().min(1).max(365).default(7),
      }),
      stage2Days: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.stage2Days" as const,
        schema: z.coerce.number().int().min(2).max(365).default(14),
      }),
      stage3Days: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.stage3Days" as const,
        schema: z.coerce.number().int().min(3).max(730).default(30),
      }),
      customStage1Text: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.customStage1Text" as const,
        schema: z.string().max(1500).nullable().optional(),
      }),
      customStage2Text: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.customStage2Text" as const,
        schema: z.string().max(1500).nullable().optional(),
      }),
      customStage3Text: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.customStage3Text" as const,
        schema: z.string().max(1500).nullable().optional(),
      }),
      customerEmail: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.customerEmail" as const,
        schema: z.string().max(255).nullable().optional(),
      }),
      invoiceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.invoiceId" as const,
        schema: z.uuid().nullable().optional(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "invoiceNumber",
      }),
      holdReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.holdReason" as const,
        options: [
          { value: "disputed", label: "holdReasons.disputed" as const },
          { value: "excluded", label: "holdReasons.excluded" as const },
          { value: "arrangement", label: "holdReasons.arrangement" as const },
        ],
        schema: z.enum(REMINDER_HOLD_REASONS).default("disputed"),
      }),
      holdNote: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.holdNote" as const,
        schema: z.string().max(1000).nullable().optional(),
      }),
      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.saved" as const,
        schema: z.boolean(),
      }),
      actionPerformed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.action" as const,
        schema: z.enum(REMINDER_POLICY_ACTIONS),
      }),
    },
  }),
  errorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        action: "save_policy",
        enabled: true,
        excluded: false,
        preDueDays: 3,
        stage1Days: 7,
        stage2Days: 14,
        stage3Days: 30,
        holdReason: "disputed",
      },
    },
    responses: {
      default: {
        saved: true,
        actionPerformed: "save_policy",
      },
    },
  },
  successTypes: {
    title: "policy.saveSuccess" as const,
    description: "policy.saveDescription" as const,
  },
});

export type InvoiceReminderPolicyGetRequest = typeof GET.types.RequestOutput;
export type InvoiceReminderPolicyGetResponse = typeof GET.types.ResponseOutput;
export type InvoiceReminderPolicyPostRequest = typeof POST.types.RequestOutput;
export type InvoiceReminderPolicyPostResponse =
  typeof POST.types.ResponseOutput;

export default { GET, POST };
