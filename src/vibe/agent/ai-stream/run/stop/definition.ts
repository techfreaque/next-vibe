import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { AGENT_STOP_ALIAS } from "../constants";
import { agentErrorTypes, agentRoles, requiredAgentField } from "../fields";
import { scopedTranslation } from "../i18n";

const StopWidget = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.StopWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "ai-stream", "run", "stop"],
  aliases: [AGENT_STOP_ALIAS, "agent-interrupt", "coding-agent-interrupt"],
  title: "stop.title",
  titleShort: "stop.titleShort",
  description: "stop.description",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.tasks" as const],
  icon: "square",
  allowedRoles: agentRoles,
  cli: { firstCliArgKey: "name" },
  fields: customWidgetObject({
    render: StopWidget,
    usage: { request: "data", response: true },
    children: {
      name: requiredAgentField,
      interrupted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "stop.fields.interrupted.label",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: agentErrorTypes,
  successTypes: {
    title: "stop.success.title",
    description: "stop.success.description",
  },
  examples: {
    requests: { default: { name: "fix-login" } },
    responses: { default: { interrupted: true } },
  },
});

export type AgentStopRequest = typeof POST.types.RequestOutput;
export type AgentStopResponse = typeof POST.types.ResponseOutput;
export default { POST } as const;
