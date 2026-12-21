import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";

import { outreachErrorTypes } from "../../errors";
import {
  dispatchRoles,
  optionalText,
  previewToggle,
  waveExample,
  waveFields,
} from "../fields";
import { scopedTranslation } from "../i18n";

const SendFollowupsWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["leads", "outreach", "dispatch", "send-followups"],
  aliases: ["outreach-send-followups"] as const,
  title: "followup.title",
  titleShort: "followup.titleShort",
  description: "followup.description",
  category: "leads",
  subCategory: "outreach",
  icon: "send",
  tags: ["tag"],
  allowedRoles: dispatchRoles,
  cli: { firstCliArgKey: "source" },
  fields: customWidgetObject({
    render: SendFollowupsWidget,
    usage: { request: "data", response: true } as const,
    children: {
      ...waveFields,
      scheduled: previewToggle("fields.scheduled"),
      strictWindow: previewToggle("fields.strictWindow"),
      stopFile: optionalText("fields.stopFile"),
      overdueFirstTouch: optionalText("fields.overdueFirstTouch"),
      verificationCache: optionalText("fields.verificationCache"),
    },
  }),
  errorTypes: outreachErrorTypes,
  successTypes: { title: "success.title", description: "followup.description" },
  examples: {
    requests: {
      default: {
        source: "followups-2026-01-01",
        execute: false,
        scheduled: false,
        strictWindow: false,
      },
    },
    responses: { default: waveExample },
  },
});

export type SendFollowupsResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
