/**
 * Connect the X account this instance posts as. Returns the page of X where
 * its owner agrees; X then sends the browser back to `callback`.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { X_CONNECT_ALIAS } from "../constants";
import { xErrorTypes, xRoles } from "../fields";
import { scopedTranslation } from "../i18n";

const XConnectWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.XConnectWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["social", "x", "connect"],
  aliases: [X_CONNECT_ALIAS],
  title: "connect.title" as const,
  titleShort: "connect.titleShort" as const,
  description: "connect.description" as const,
  icon: "link" as const,
  category: "publishing",
  subCategory: "xAccount",
  tags: ["tags.x" as const],
  allowedRoles: [...xRoles, UserRole.AI_TOOL_OFF],
  ui: { kind: "action", scope: "platform" },
  fields: customWidgetObject({
    render: XConnectWidgetLazy,
    usage: { response: true },
    children: {
      url: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "connect.open" as const,
        schema: z.url(),
      }),
      handle: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.account" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: xErrorTypes,
  successTypes: {
    title: "connect.success" as const,
    description: "connect.description" as const,
  },
  examples: {
    responses: {
      default: {
        url: "https://x.com/i/oauth2/authorize?response_type=code",
        handle: "example_bot",
      },
    },
  },
});

export type XConnectResponse = typeof POST.types.ResponseOutput;

export default { POST };
