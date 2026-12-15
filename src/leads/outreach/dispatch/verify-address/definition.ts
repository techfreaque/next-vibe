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

import { outreachErrorTypes } from "../../errors";
import { AddressReason, AddressStatus } from "../enum";
import { dispatchRoles, previewToggle } from "../fields";
import { scopedTranslation } from "../i18n";

const VerifyAddressWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["leads", "outreach", "dispatch", "verify-address"],
  aliases: ["outreach-verify-address"] as const,
  title: "verify.title",
  titleShort: "verify.titleShort",
  description: "verify.description",
  category: "leads",
  subCategory: "outreach",
  icon: "search",
  tags: ["tag"],
  allowedRoles: dispatchRoles,
  cli: { firstCliArgKey: "address" },
  fields: customWidgetObject({
    render: VerifyAddressWidget,
    usage: { request: "data", response: true } as const,
    children: {
      address: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.address",
        schema: z.string().trim().min(1).max(320),
      }),
      live: previewToggle("fields.live"),
      status: responseField(scopedTranslation, {
        label: "fields.status",
        type: WidgetType.TEXT,
        schema: z.enum(AddressStatus),
      }),
      reason: responseField(scopedTranslation, {
        label: "fields.reason",
        type: WidgetType.TEXT,
        schema: z.enum(AddressReason),
      }),
    },
  }),
  errorTypes: outreachErrorTypes,
  successTypes: { title: "success.title", description: "verify.description" },
  examples: {
    requests: { default: { address: "address", live: false } },
    responses: {
      default: { status: AddressStatus.fail, reason: AddressReason.syntax },
    },
  },
});

export type VerifyRequest = typeof POST.types.RequestOutput;
export type VerifyResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
