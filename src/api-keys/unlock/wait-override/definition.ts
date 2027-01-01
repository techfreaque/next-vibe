/**
 * Per-account API waiting period (admin) - endpoint definitions
 * GET  /api-keys/unlock/wait-override  the account's override, the global
 *                                      waiting period and the one that applies
 * POST /api-keys/unlock/wait-override  set another waiting period for one
 *                                      account, or clear it so the global
 *                                      API_UNLOCK_CARD_WAIT_DAYS applies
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
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import {
  API_UNLOCK_WAIT_OVERRIDE_ALIAS,
  API_UNLOCK_WAIT_OVERRIDE_MAX_DAYS,
} from "../constants";
import { API_UNLOCK_ERROR_TYPES } from "../definition";
import { scopedTranslation } from "../i18n";

const ApiUnlockWaitOverrideViewWidget = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.ApiUnlockWaitOverrideViewWidget,
  })),
);

const ApiUnlockWaitOverrideEditWidget = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.ApiUnlockWaitOverrideEditWidget,
  })),
);

const userIdField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.UUID,
  label: "waitOverride.fields.userId.label",
  description: "waitOverride.fields.userId.description",
  schema: z.string().uuid(),
  includeInCacheKey: true,
});

const stateFields = {
  overrideDays: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "waitOverride.response.overrideDays",
    schema: z.number().int().nullable(),
  }),
  globalDays: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "waitOverride.response.globalDays",
    schema: z.number().int(),
  }),
  effectiveDays: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "waitOverride.response.effectiveDays",
    schema: z.number().int(),
  }),
};

const exampleState = {
  overrideDays: 7,
  globalDays: 14,
  effectiveDays: 7,
};

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["api-keys", "unlock", "wait-override"],
  aliases: [`${API_UNLOCK_WAIT_OVERRIDE_ALIAS}-get`] as const,
  title: "waitOverride.get.title",
  titleShort: "waitOverride.get.titleShort",
  description: "waitOverride.get.description",
  icon: "clock",
  category: "account",
  tags: ["tag"],
  allowedRoles: [UserRole.ADMIN] as const,
  fields: customWidgetObject({
    render: ApiUnlockWaitOverrideViewWidget,
    usage: { request: "data", response: true } as const,
    children: {
      userId: userIdField,
      ...stateFields,
    },
  }),
  errorTypes: API_UNLOCK_ERROR_TYPES,
  successTypes: {
    title: "waitOverride.get.success.title",
    description: "waitOverride.get.success.description",
  },
  examples: {
    requests: {
      default: { userId: "00000000-0000-4000-8000-000000000001" },
    },
    responses: { default: exampleState },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["api-keys", "unlock", "wait-override"],
  aliases: [API_UNLOCK_WAIT_OVERRIDE_ALIAS] as const,
  title: "waitOverride.post.title",
  titleShort: "waitOverride.post.titleShort",
  description: "waitOverride.post.description",
  icon: "clock",
  category: "account",
  tags: ["tag"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF] as const,
  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        await apiClient.refetchEndpoint(GET, data.logger, {
          requestData: { userId: data.requestData.userId },
        });
      },
    },
  },
  fields: customWidgetObject({
    render: ApiUnlockWaitOverrideEditWidget,
    usage: { request: "data", response: true } as const,
    children: {
      userId: userIdField,
      days: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "waitOverride.fields.days.label",
        description: "waitOverride.fields.days.description",
        schema: z
          .number()
          .int()
          .min(0)
          .max(API_UNLOCK_WAIT_OVERRIDE_MAX_DAYS)
          .optional(),
      }),
      // Explicit, so an empty number field never reads as "0 days".
      clear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "waitOverride.fields.clear.label",
        description: "waitOverride.fields.clear.description",
        schema: z.boolean().optional(),
      }),
      ...stateFields,
      submitButton: submitButton(scopedTranslation, {
        label: "waitOverride.post.submitButton.label",
        loadingText: "waitOverride.post.submitButton.loading",
        icon: "check",
        variant: "primary",
        usage: { request: "data" },
      }),
    },
  }),
  errorTypes: API_UNLOCK_ERROR_TYPES,
  successTypes: {
    title: "waitOverride.post.success.title",
    description: "waitOverride.post.success.description",
  },
  examples: {
    requests: {
      default: { userId: "00000000-0000-4000-8000-000000000001", days: 7 },
      clear: { userId: "00000000-0000-4000-8000-000000000001", clear: true },
    },
    responses: { default: exampleState },
  },
});

const apiUnlockWaitOverrideEndpoints = { GET, POST } as const;
export default apiUnlockWaitOverrideEndpoints;

export type ApiUnlockWaitOverrideGetResponseOutput =
  typeof GET.types.ResponseOutput;
export type ApiUnlockWaitOverridePostRequestOutput =
  typeof POST.types.RequestOutput;
export type ApiUnlockWaitOverridePostResponseOutput =
  typeof POST.types.ResponseOutput;
