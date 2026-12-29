/** Rename a till, move it, change where its cash and stock are booked, or switch it off. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { posAllowedRoles } from "@/pos/allowed-roles";

import { scopedTranslation } from "../../../i18n";
import { refreshPosTills } from "../../shared/refresh";

const PosTerminalUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PosTerminalUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["pos", "terminal", "[terminalId]", "update"],
  aliases: ["pos-terminal-update"],
  title: "terminalUpdate.title",
  titleShort: "terminalUpdate.title",
  description: "terminalUpdate.description",
  category: "pos",
  subCategory: "POS: Terminals",
  tags: ["tags.pos", "tags.terminal"],
  allowedRoles: posAllowedRoles,
  icon: "pencil",
  ui: { kind: "action", recordOf: "pos-terminal", scope: "company" },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: ({ logger }) => {
        void refreshPosTills(logger);
      },
    },
  },

  fields: customWidgetObject({
    render: PosTerminalUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      terminalId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "terminalList.get.terminalId.label",
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "terminalCreate.post.name.label",
        description: "terminalCreate.post.name.description",
        schema: z.string().trim().min(1).max(255).optional(),
      }),
      location: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "terminalCreate.post.location.label",
        description: "terminalCreate.post.location.description",
        schema: z.string().trim().max(255).nullish(),
      }),
      cashAccountNodeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "terminalCreate.post.cashAccountNodeId.label",
        description: "terminalCreate.post.cashAccountNodeId.description",
        schema: z.uuid().nullish(),
      }),
      warehouseId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "terminalCreate.post.warehouseId.label",
        description: "terminalCreate.post.warehouseId.description",
        schema: z.uuid().nullish(),
      }),
      isActive: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "terminalUpdate.active",
        description: "terminalUpdate.activeHint",
        schema: z.boolean().optional(),
      }),
      savedName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "terminalCreate.post.name.label",
        schema: z.string(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "terminalCreate.post.errors.validation.title",
      description: "terminalCreate.post.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "terminalCreate.post.errors.unauthorized.title",
      description: "terminalCreate.post.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "terminalCreate.post.errors.forbidden.title",
      description: "terminalUpdate.adminsOnly",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "terminalCreate.post.errors.conflict.title",
      description: "terminalCreate.post.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "terminalUpdate.notSaved",
      description: "terminalCreate.post.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "terminalUpdate.notSaved",
      description: "terminalCreate.post.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "terminalCreate.post.errors.network.title",
      description: "terminalCreate.post.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "terminalCreate.post.errors.notFound.title",
      description: "terminalCreate.post.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "terminalCreate.post.errors.unsavedChanges.title",
      description: "terminalCreate.post.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "terminalUpdate.saved",
    description: "terminalUpdate.saved",
  },

  examples: {
    urlPathParams: {
      default: { terminalId: "aabbccdd-e89b-12d3-a456-426614174001" },
    },
    requests: { default: { name: "Front counter", isActive: true } },
    responses: { default: { savedName: "Front counter" } },
  },
});

export type PosTerminalUpdateRequest = typeof PATCH.types.RequestOutput;
export type PosTerminalUpdateResponse = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
