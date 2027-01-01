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

import {
  policySourceOptions,
  usagePolicyChangeRoles,
  usagePolicyErrorTypes,
  usagePolicyRoles,
  userSourceGrantSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";
import { policySourceSchema } from "../pacing";

const UsagePolicyGrantsListWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.UsagePolicyGrantsListWidget,
  })),
);
const UsagePolicyGrantSetWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.UsagePolicyGrantSetWidget,
  })),
);
const UsagePolicyGrantDeleteWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.UsagePolicyGrantDeleteWidget,
  })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "usage-policy", "grants"],
  aliases: ["usage-policy-grants"],
  title: "grants.get.title",
  titleShort: "grants.get.titleShort",
  description: "grants.get.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.policy"],
  icon: "users",
  allowedRoles: usagePolicyRoles,
  fields: customWidgetObject({
    render: UsagePolicyGrantsListWidget,
    usage: { request: "data", response: true },
    children: {
      userId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "grants.get.fields.userId.label",
        description: "grants.get.fields.userId.description",
        schema: z.string().uuid().optional(),
      }),
      source: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "grants.get.fields.source.label",
        description: "grants.get.fields.source.description",
        options: policySourceOptions,
        schema: policySourceSchema.optional(),
      }),
      grants: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "grants.get.fields.grants.label",
        schema: z.array(userSourceGrantSchema),
      }),
    },
  }),
  errorTypes: usagePolicyErrorTypes,
  successTypes: {
    title: "grants.get.success.title",
    description: "grants.get.success.description",
  },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        grants: [
          {
            userId: "00000000-0000-4000-8000-0000000000b1",
            source: "codex",
            allowed: true,
            weeklyValueBudgetUsd: 15,
            updatedAt: "2026-12-13T10:00:00.000Z",
          },
        ],
      },
    },
  },
});

const { PUT } = createEndpoint({
  scopedTranslation,
  method: Methods.PUT,
  path: ["vibe", "agent", "usage-policy", "grants"],
  aliases: ["usage-policy-grant-set"],
  title: "grants.put.title",
  titleShort: "grants.put.titleShort",
  description: "grants.put.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.policy"],
  icon: "user-check",
  allowedRoles: usagePolicyChangeRoles,
  fields: customWidgetObject({
    render: UsagePolicyGrantSetWidget,
    usage: { request: "data", response: true },
    children: {
      userId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "grants.put.fields.userId.label",
        description: "grants.put.fields.userId.description",
        schema: z.string().uuid(),
      }),
      source: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "grants.put.fields.source.label",
        description: "grants.put.fields.source.description",
        options: policySourceOptions,
        schema: policySourceSchema,
      }),
      allowed: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "grants.put.fields.allowed.label",
        description: "grants.put.fields.allowed.description",
        schema: z.boolean(),
      }),
      weeklyValueBudgetUsd: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "grants.put.fields.weeklyValueBudgetUsd.label",
        description: "grants.put.fields.weeklyValueBudgetUsd.description",
        schema: z.number().positive().nullable().optional(),
      }),
      grant: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "grants.get.fields.grants.label",
        schema: userSourceGrantSchema,
      }),
    },
  }),
  errorTypes: usagePolicyErrorTypes,
  successTypes: {
    title: "grants.put.success.title",
    description: "grants.put.success.description",
  },
  examples: {
    requests: {
      default: {
        userId: "00000000-0000-4000-8000-0000000000b1",
        source: "codex",
        allowed: true,
        weeklyValueBudgetUsd: 15,
      },
    },
    responses: {
      default: {
        grant: {
          userId: "00000000-0000-4000-8000-0000000000b1",
          source: "codex",
          allowed: true,
          weeklyValueBudgetUsd: 15,
          updatedAt: "2026-12-13T10:00:00.000Z",
        },
      },
    },
  },
});

const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["vibe", "agent", "usage-policy", "grants"],
  aliases: ["usage-policy-grant-delete"],
  title: "grants.delete.title",
  titleShort: "grants.delete.titleShort",
  description: "grants.delete.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.policy"],
  icon: "trash",
  allowedRoles: usagePolicyChangeRoles,
  fields: customWidgetObject({
    render: UsagePolicyGrantDeleteWidget,
    usage: { request: "data", response: true },
    children: {
      userId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "grants.delete.fields.userId.label",
        description: "grants.delete.fields.userId.description",
        schema: z.string().uuid(),
      }),
      source: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "grants.delete.fields.source.label",
        description: "grants.delete.fields.source.description",
        options: policySourceOptions,
        schema: policySourceSchema,
      }),
      deleted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "grants.delete.fields.deleted.label",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: usagePolicyErrorTypes,
  successTypes: {
    title: "grants.delete.success.title",
    description: "grants.delete.success.description",
  },
  examples: {
    requests: {
      default: {
        userId: "00000000-0000-4000-8000-0000000000b1",
        source: "codex",
      },
    },
    responses: {
      default: {
        deleted: true,
      },
    },
  },
});

export type UsagePolicyGrantsListRequest = typeof GET.types.RequestOutput;
export type UsagePolicyGrantsListResponse = typeof GET.types.ResponseOutput;
export type UsagePolicyGrantSetRequest = typeof PUT.types.RequestOutput;
export type UsagePolicyGrantSetResponse = typeof PUT.types.ResponseOutput;
export type UsagePolicyGrantDeleteRequest = typeof DELETE.types.RequestOutput;
export type UsagePolicyGrantDeleteResponse = typeof DELETE.types.ResponseOutput;
export default { GET, PUT, DELETE };
