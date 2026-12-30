/**
 * Notifications list - the signed-in user's notifications, unread first.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { paginationField } from "next-vibe/unified-ui/widgets/containers/pagination/types";
import { z } from "zod";

import record from "../[notificationId]/definition";
import {
  notificationErrorTypes,
  notificationExample,
  notificationFields,
  notificationRoles,
} from "../[notificationId]/fields";
import {
  NOTIFICATIONS_COLLECTION,
  NOTIFICATIONS_LIST_ALIAS,
} from "../constants";
import { scopedTranslation } from "../i18n";
import read from "../read/definition";

const NotificationsListContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.NotificationsListContainer })),
);

const NotificationsListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.NotificationsListControls })),
);

const fields = customWidgetObject({
  render: NotificationsListContainer,
  usage: { request: "data", response: true } as const,
  children: {
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "list.get.search",
      placeholder: "list.get.search",
      schema: z.string().trim().max(200).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "list.get.status",
      options: [
        { value: "unread", label: "list.get.unread" },
        { value: "read", label: "list.get.response.notifications.readState" },
      ],
      schema: z.enum(["unread", "read"]).optional(),
    }),
    group: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "list.get.group",
      options: [
        { value: "team", label: "list.get.team" },
        { value: "technical", label: "list.get.technical" },
      ],
      schema: z.enum(["team", "technical"]).optional(),
    }),
    notifications: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: notificationFields,
      }),
    }),
    unreadCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.get.response.unreadCount" as const,
      schema: z.coerce.number(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number(),
    }),
    paginationInfo: paginationField({ order: 2 }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["notifications", "list"],
  options: {
    accountCollection: NOTIFICATIONS_COLLECTION,
    formOptions: { autoSubmit: true, debounceMs: 250, persistForm: false },
  },
  aliases: [NOTIFICATIONS_LIST_ALIAS],
  title: "list.get.title" as const,
  titleShort: "list.get.titleShort" as const,
  description: "list.get.description" as const,
  category: "notifications" as const,
  icon: "bell" as const,
  tags: ["tags.notifications" as const, "tags.list" as const],
  allowedRoles: notificationRoles,
  ui: {
    kind: "collection",
    recordOf: "notification",
    scope: "self",
    view: {
      rows: "notifications",
      identity: "id",
      title: "title",
      columns: ["title", "createdAt", "read", "type"],
      presentation: {
        priority: ["read", "type", "createdAt"],
        reference: "body",
        wrapTitle: true,
      },
      filters: ["search", "status", "group"],
      savable: ["status", "group"],
      presets: [
        {
          id: "team-unread",
          title: "list.get.teamUnread",
          request: { group: "team", status: "unread" },
          default: true,
        },
        {
          id: "team",
          title: "list.get.team",
          request: { group: "team" },
        },
        {
          id: "technical",
          title: "list.get.technical",
          request: { group: "technical" },
        },
      ],
      paging: {
        kind: "page",
        page: "paginationInfo.page",
        pageSize: "paginationInfo.limit",
        total: "paginationInfo.totalCount",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      create: false,
      empty: { title: "list.get.emptyTitle", hint: "list.get.emptyHint" },
      controls: NotificationsListControls,
      open: resourceViewRef(fields, "notifications", record.GET, {
        urlPathParams: { notificationId: "id" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "notifications",
          read.POST,
          {
            data: { id: "id" },
          },
          {
            placement: "button",
            when: { field: "read", in: [false] },
          },
        ),
      ],
    },
  },

  fields,

  examples: {
    requests: {
      default: { paginationInfo: { page: 1, limit: 20 } },
    },
    responses: {
      default: {
        notifications: [notificationExample],
        unreadCount: 1,
        currentPage: 1,
        pageSizeApplied: 20,
        paginationInfo: { totalCount: 1, pageCount: 1 },
      },
    },
  },
  errorTypes: notificationErrorTypes,
  successTypes: {
    title: "success.title" as const,
    description: "success.description" as const,
  },
});

export type NotificationsListGetResponseOutput =
  typeof GET.types.ResponseOutput;
export type NotificationItem =
  NotificationsListGetResponseOutput["notifications"][number];

export default { GET } as const;
