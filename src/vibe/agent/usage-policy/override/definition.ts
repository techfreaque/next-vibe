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
  overrideActionOptions,
  overrideActionSchema,
  policySourceOptions,
  usagePolicyChangeRoles,
  usagePolicyErrorTypes,
} from "../fields";
import { scopedTranslation } from "../i18n";
import { pacingOverrideSchema, policySourceSchema } from "../pacing";

const UsagePolicyOverrideWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.UsagePolicyOverrideWidget,
  })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "usage-policy", "override"],
  aliases: ["usage-policy-override"],
  title: "override.post.title",
  titleShort: "override.post.titleShort",
  description: "override.post.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["tags.policy"],
  icon: "sliders",
  allowedRoles: usagePolicyChangeRoles,
  cli: { firstCliArgKey: "source" },
  fields: customWidgetObject({
    render: UsagePolicyOverrideWidget,
    usage: { request: "data", response: true },
    children: {
      source: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "override.post.fields.source.label",
        description: "override.post.fields.source.description",
        options: policySourceOptions,
        schema: policySourceSchema,
      }),
      mode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "override.post.fields.mode.label",
        description: "override.post.fields.mode.description",
        options: overrideActionOptions,
        schema: overrideActionSchema,
      }),
      override: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "override.post.fields.override.label",
        schema: pacingOverrideSchema.nullable(),
      }),
      timezone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "override.post.fields.timezone.label",
        schema: z.string(),
      }),
      appliedSource: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "override.post.fields.source.label",
        schema: policySourceSchema,
      }),
    },
  }),
  errorTypes: usagePolicyErrorTypes,
  successTypes: {
    title: "override.post.success.title",
    description: "override.post.success.description",
  },
  examples: {
    requests: {
      default: { source: "codex", mode: "free-today" },
      clear: { source: "codex", mode: "clear" },
    },
    responses: {
      default: {
        appliedSource: "codex",
        override: {
          mode: "free-today",
          expiresAt: "2026-12-14T00:00:00.000Z",
        },
        timezone: "UTC",
      },
    },
  },
});

export type UsagePolicyOverrideRequest = typeof POST.types.RequestOutput;
export type UsagePolicyOverrideResponse = typeof POST.types.ResponseOutput;
export default { POST };
