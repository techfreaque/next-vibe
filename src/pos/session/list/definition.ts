/** Every shift of a company's tills: who sold, how much, and whether the cash was right. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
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
import { z } from "zod";

import { posAllowedRoles } from "@/pos/allowed-roles";

import {
  PosSessionStatus,
  PosSessionStatusDB,
  PosSessionStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import sessionGet from "../[sessionId]/get/definition";
import { POS_SESSION_LIST_ALIAS } from "./constants";

const PosSessionListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PosSessionListWidget })),
);

const fields = customWidgetObject({
  render: PosSessionListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "orderList.get.companyId.label",
      hidden: true,
      schema: z.uuid().optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "sessionGet.get.response.status",
      options: PosSessionStatusOptions,
      schema: z.enum(PosSessionStatusDB).optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "orderList.get.page.label",
      schema: z.number().int().min(1).optional(),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "orderList.get.pageSize.label",
      schema: z.number().int().min(1).max(100).optional(),
    }),

    count: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "shiftList.title",
      hidden: true,
      schema: z.number().int(),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "orderList.get.companyId.label",
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    shifts: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionGet.get.response.id",
            hidden: true,
            schema: z.uuid(),
          }),
          terminalName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionGet.get.response.terminalName",
            schema: z.string(),
          }),
          cashierName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionGet.get.response.cashierName",
            schema: z.string().nullable(),
          }),
          openedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionGet.get.response.openedAt",
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date(),
          }),
          closedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionGet.get.response.closedAt",
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date().nullable(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "sessionGet.get.response.status",
            options: PosSessionStatusOptions,
            schema: z.enum(PosSessionStatusDB),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "shared.currency",
            hidden: true,
            schema: z.string(),
          }),
          salesTotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "shiftList.salesTotal",
            fieldType: FieldDataType.NUMBER,
            schema: z.number(),
          }),
          cashDifference: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "shiftList.difference",
            fieldType: FieldDataType.NUMBER,
            schema: z.number().nullable(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["pos", "session", "list"],
  aliases: [POS_SESSION_LIST_ALIAS] as const,
  title: "shiftList.title",
  titleShort: "shiftList.title",
  description: "shiftList.description",
  category: "pos",
  subCategory: "POS: Sessions",
  tags: ["tags.pos", "tags.session", "tags.list"],
  allowedRoles: posAllowedRoles,
  icon: "clock",

  fields,
  ui: {
    kind: "collection",
    recordOf: "pos-session",
    scope: "company",
    view: {
      rows: "shifts",
      identity: "id",
      title: "terminalName",
      presentation: {
        reference: "cashierName",
        priority: ["openedAt", "status", "salesTotal", "cashDifference"],
      },
      columns: [
        "terminalName",
        "cashierName",
        "openedAt",
        "closedAt",
        "salesTotal",
        "cashDifference",
        "status",
      ],
      money: [
        { field: "salesTotal", currency: "currency" },
        { field: "cashDifference", currency: "currency" },
      ],
      filters: ["status"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "count",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      // A shift starts with the till, not with a form here.
      create: false,
      presets: [
        {
          id: "open",
          title: "enums.sessionStatus.open",
          request: { status: PosSessionStatus.OPEN },
        },
        {
          id: "closed",
          title: "enums.sessionStatus.closed",
          request: { status: PosSessionStatus.CLOSED },
        },
      ],
      empty: { title: "shiftList.empty", hint: "shiftList.emptyHint" },
      open: resourceViewRef(fields, "shifts", sessionGet.GET, {
        urlPathParams: { sessionId: "id" },
      }),
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "sessionGet.get.errors.validation.title",
      description: "sessionGet.get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "sessionGet.get.errors.unauthorized.title",
      description: "sessionGet.get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "sessionGet.get.errors.forbidden.title",
      description: "sessionGet.get.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "sessionGet.get.errors.conflict.title",
      description: "sessionGet.get.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "sessionGet.get.errors.server.title",
      description: "sessionGet.get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "sessionGet.get.errors.unknown.title",
      description: "sessionGet.get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "sessionGet.get.errors.network.title",
      description: "sessionGet.get.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "sessionGet.get.errors.notFound.title",
      description: "sessionGet.get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "sessionGet.get.errors.unsavedChanges.title",
      description: "sessionGet.get.errors.unsavedChanges.description",
    },
  },

  options: { formOptions: { autoSubmit: true, debounceMs: 250 } },

  successTypes: {
    title: "sessionGet.get.success.title",
    description: "sessionGet.get.success.description",
  },

  examples: {
    requests: { default: { page: 1, pageSize: 20 } },
    responses: {
      default: { count: 0, selectedCompanyId: null, shifts: [] },
    },
  },
});

export type PosSessionListRequest = typeof GET.types.RequestOutput;
export type PosSessionListResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
