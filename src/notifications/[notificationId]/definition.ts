import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { NOTIFICATIONS_COLLECTION } from "../constants";
import { scopedTranslation } from "../i18n";
import {
  notificationErrorTypes,
  notificationExample,
  notificationFields,
  notificationRoles,
} from "./fields";

const NotificationRecord = lazyWidget(() => import("./widget"));

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["notifications", "[notificationId]"],
  aliases: ["notification-detail"],
  title: "record.title",
  titleShort: "record.title",
  description: "record.description",
  category: "notifications",
  icon: "bell",
  tags: ["tags.notifications"],
  allowedRoles: notificationRoles,
  options: { accountCollection: NOTIFICATIONS_COLLECTION },
  ui: { kind: "record", recordOf: "notification", scope: "self" },
  fields: customWidgetObject({
    render: NotificationRecord,
    usage: { request: "urlPathParams", response: true },
    children: {
      notificationId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "read.post.id.label",
        schema: z.uuid(),
      }),
      ...notificationFields,
      contractLink: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "record.openContract",
        schema: z.string().optional(),
      }),
    },
  }),
  errorTypes: notificationErrorTypes,
  successTypes: { title: "success.title", description: "success.description" },
  examples: {
    urlPathParams: { default: { notificationId: notificationExample.id } },
    responses: { default: notificationExample },
  },
});

export type NotificationRecordOutput = typeof GET.types.ResponseOutput;

export default { GET } as const;
