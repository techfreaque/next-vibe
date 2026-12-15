import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";

import { outreachErrorTypes } from "../../errors";
import { dispatchRoles, waveExample, waveFields } from "../fields";
import { scopedTranslation } from "../i18n";

const SendBatchWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["leads", "outreach", "dispatch", "send-batch"],
  aliases: ["outreach-send-batch"] as const,
  title: "cold.title",
  titleShort: "cold.titleShort",
  description: "cold.description",
  category: "leads",
  subCategory: "outreach",
  icon: "send",
  tags: ["tag"],
  allowedRoles: dispatchRoles,
  cli: { firstCliArgKey: "source" },
  fields: customWidgetObject({
    render: SendBatchWidget,
    usage: { request: "data", response: true } as const,
    children: waveFields,
  }),
  errorTypes: outreachErrorTypes,
  successTypes: { title: "success.title", description: "cold.description" },
  examples: {
    requests: {
      default: { source: "queue-2026-01-01-batch-1.txt", execute: false },
    },
    responses: { default: waveExample },
  },
});

export type SendBatchResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
