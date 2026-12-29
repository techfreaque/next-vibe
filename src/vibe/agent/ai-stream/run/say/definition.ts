import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { AGENT_SAY_ALIAS } from "../constants";
import { agentErrorTypes, agentRoles, requiredAgentField } from "../fields";
import { scopedTranslation } from "../i18n";

const SayWidget = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.SayWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "ai-stream", "run", "say"],
  aliases: [AGENT_SAY_ALIAS, "coding-agent-say"],
  title: "say.title",
  titleShort: "say.titleShort",
  description: "say.description",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.tasks" as const],
  icon: "send",
  allowedRoles: agentRoles,
  cli: { firstCliArgKey: "name" },
  fields: customWidgetObject({
    render: SayWidget,
    usage: { request: "data", response: true },
    children: {
      name: requiredAgentField,
      message: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "say.fields.message.label",
        description: "say.fields.message.description",
        schema: z.string().optional(),
      }),
      // A file of this server, so only for the people who run it.
      messageFile: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "say.fields.messageFile.label",
        description: "say.fields.messageFile.description",
        visibleFor: [UserPermissionRole.ADMIN],
        schema: z.string().optional(),
      }),
      queued: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "say.fields.queued.label",
        schema: z.boolean().optional(),
      }),
      delivered: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "say.fields.delivered.label",
        schema: z.boolean(),
      }),
      hint: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "say.fields.hint.label",
        schema: z.string().optional(),
      }),
    },
  }),
  errorTypes: agentErrorTypes,
  successTypes: {
    title: "say.success.title",
    description: "say.success.description",
  },
  examples: {
    requests: {
      default: { name: "fix-login", message: "Also cover the logout path." },
    },
    responses: { default: { delivered: true } },
  },
});

export type AgentSayRequest = typeof POST.types.RequestOutput;
export type AgentSayResponse = typeof POST.types.ResponseOutput;
export default { POST } as const;
