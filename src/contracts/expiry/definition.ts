/**
 * Daily contract expiry run: reminds owners before the notice deadline,
 * renews auto-renewing contracts and closes the ones that ran out. In-app
 * notifications only; nothing is mailed to customers or suppliers. Cron in
 * task.ts; admins can run it by hand (dry run shows what would happen).
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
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

import { scopedTranslation } from "../i18n";
import {
  companyPickerEndpoint,
  contractDateSchema,
  contractErrorTypes,
  EXAMPLE_CONTRACT_ID,
} from "../shared/endpoint-basics";

const ExpiryRunWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ExpiryRunWidget })),
);

export const ExpiryOutcomeDB = ["remind", "renew", "expire"] as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contracts", "expiry"],
  aliases: ["contracts-expiry-run"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST] as const,
  title: "expiry.title" as const,
  titleShort: "expiry.titleShort" as const,
  description: "expiry.description" as const,
  category: "sales",
  icon: "bell" as const,
  tags: ["tags.contracts" as const],
  ui: { kind: "action", scope: "platform" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: ExpiryRunWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        description: "expiry.companyHint" as const,
        schema: z.uuid().optional(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      asOf: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "expiry.asOf" as const,
        description: "expiry.asOfHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: contractDateSchema.optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "expiry.dryRun" as const,
        description: "expiry.dryRunHint" as const,
        schema: z.boolean().default(false),
      }),

      checked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "expiry.checked" as const,
        schema: z.number().int().nonnegative(),
      }),
      reminded: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "expiry.reminded" as const,
        schema: z.number().int().nonnegative(),
      }),
      renewed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "expiry.renewed" as const,
        schema: z.number().int().nonnegative(),
      }),
      expired: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "expiry.expired" as const,
        schema: z.number().int().nonnegative(),
      }),
      notifications: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "expiry.notifications" as const,
        schema: z.number().int().nonnegative(),
      }),
      steps: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "expiry.steps" as const,
        schema: z.array(
          z.object({
            contractId: z.uuid(),
            contractNumber: z.string(),
            outcome: z.enum(ExpiryOutcomeDB),
            endDate: z.string().nullable(),
          }),
        ),
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "expiry.success" as const,
    description: "expiry.description" as const,
  },
  examples: {
    requests: { default: { dryRun: true } },
    responses: {
      default: {
        checked: 12,
        reminded: 1,
        renewed: 1,
        expired: 0,
        notifications: 2,
        steps: [
          {
            contractId: EXAMPLE_CONTRACT_ID,
            contractNumber: "CT-2026-0001",
            outcome: "remind",
            endDate: "2026-12-31",
          },
        ],
      },
    },
  },
});

export type ExpiryRunRequest = typeof POST.types.RequestOutput;
export type ExpiryRunResponse = typeof POST.types.ResponseOutput;

export default { POST };
