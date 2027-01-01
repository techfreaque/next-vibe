/**
 * Renewal reminder run: mails Whop subscribers a few days before their plan
 * renews, once per billing period. Hourly cron in task.ts; admins can run it
 * by hand (dry run lists who is due and sends nothing).
 */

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

import { scopedTranslation } from "./i18n";

const RenewalReminderRunWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RenewalReminderRunWidget })),
);

export const RENEWAL_REMINDER_ALIAS = "payment-renewal-reminder" as const;

export const RenewalReminderOutcomeDB = [
  "due",
  "sent",
  "alreadySent",
  "failed",
  "noPayment",
] as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "customer-notice", "renewal-reminder"],
  aliases: [RENEWAL_REMINDER_ALIAS],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST] as const,
  title: "run.title" as const,
  titleShort: "run.titleShort" as const,
  description: "run.description" as const,
  category: "payments",
  icon: "bell" as const,
  tags: ["tags.payments" as const],
  ui: { kind: "action", scope: "platform" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: RenewalReminderRunWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "run.dryRun" as const,
        description: "run.dryRunHint" as const,
        schema: z.boolean().default(true),
      }),
      endingPlans: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "run.endingPlans" as const,
        description: "run.endingPlansHint" as const,
        schema: z.boolean().default(false),
      }),

      due: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "run.due" as const,
        schema: z.number().int().nonnegative(),
      }),
      sent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "run.sent" as const,
        schema: z.number().int().nonnegative(),
      }),
      steps: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "run.steps" as const,
        schema: z.array(
          z.object({
            subscriptionId: z.uuid(),
            renewsAt: z.string(),
            outcome: z.enum(RenewalReminderOutcomeDB),
          }),
        ),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "run.errors.validation.title",
      description: "run.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "run.errors.unauthorized.title",
      description: "run.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "run.errors.forbidden.title",
      description: "run.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "run.errors.notFound.title",
      description: "run.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "run.errors.server.title",
      description: "run.errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "run.errors.network.title",
      description: "run.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "run.errors.unknown.title",
      description: "run.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "run.errors.unsavedChanges.title",
      description: "run.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "run.errors.conflict.title",
      description: "run.errors.conflict.description",
    },
  },
  successTypes: {
    title: "run.success" as const,
    description: "run.description" as const,
  },
  examples: {
    requests: { default: { dryRun: true } },
    responses: {
      default: {
        due: 1,
        sent: 0,
        steps: [
          {
            subscriptionId: "00000000-0000-4000-8000-000000000001",
            renewsAt: "2027-01-16T12:00:00.000Z",
            outcome: "due",
          },
        ],
      },
    },
  },
});

export type RenewalReminderRunRequest = typeof POST.types.RequestOutput;
export type RenewalReminderRunResponse = typeof POST.types.ResponseOutput;

export default { POST };
