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

import { bankErrorTypes } from "../../bank/shared/endpoint-errors";
import { scopedTranslation } from "../i18n";

const render = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.WalletReadWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "bank-connections", "wallet"],
  aliases: ["bank-wallet-read"],
  title: "wallet.title",
  titleShort: "wallet.title",
  description: "wallet.description",
  category: "finance",
  subCategory: "Bank reconciliation",
  icon: "wallet",
  tags: ["connection"],
  admin: { role: "record" },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.AI_ASKS_FIRST,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger, requestData }) => {
        const [{ apiClient }, { default: privacy }] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../privacy/definition"),
        ]);
        await apiClient.refetchEndpoint(privacy.GET, logger, {
          requestData: { connectionId: requestData.connectionId },
        });
      },
    },
  },
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      connectionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "connection",
        schema: z.uuid(),
      }),
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "wallet.from",
        schema: z.iso.date(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "preview",
        schema: z.boolean().default(true),
      }),
      result: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "wallet.title",
        schema: z.object({
          preview: z.boolean(),
          read: z.number().int(),
          held: z.number().int(),
          known: z.number().int(),
          unpriced: z.number().int(),
        }),
      }),
    },
  }),
  errorTypes: bankErrorTypes,
  successTypes: { title: "wallet.title", description: "wallet.description" },
  examples: {
    requests: {
      default: {
        connectionId: "00000000-0000-4000-8000-000000000001",
        from: "2026-01-01",
        dryRun: true,
      },
    },
    responses: {
      default: {
        result: { preview: true, read: 12, held: 10, known: 2, unpriced: 0 },
      },
    },
  },
});

export type WalletReadInput = typeof POST.types.RequestOutput;
export type WalletReadOutput = typeof POST.types.ResponseOutput;
export default { POST };
