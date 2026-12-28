/**
 * Cortex Undo Definition
 * POST that takes back everything one request changed. Files that changed again
 * since then stay as they are. The undo is a change of its own.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import { CORTEX_UNDO_ALIAS } from "../../constants";
import { scopedTranslation } from "../i18n";

const CortexUndoWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexUndoWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "revisions", "undo"],
  aliases: [CORTEX_UNDO_ALIAS] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  cli: { firstCliArgKey: "changeId" },

  title: "undo.title" as const,
  titleShort: "undo.titleShort" as const,
  description: "undo.description" as const,
  statusBadge: {
    loading: {
      label: "undo.status.loading" as const,
      color: "bg-amber-500/10 text-amber-500",
    },
    done: {
      label: "undo.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "rotate-ccw",
  category: "cortex",
  tags: ["tags.cortex" as const],
  defaultExpanded: false,

  options: {
    mutationOptions: {
      // Every open view of the files, their history and the trash is stale.
      onSuccess: async (data) => {
        const [changesDef, trashDef, historyDef, readDef, listDef] =
          await Promise.all([
            import("../changes/definition"),
            import("../trash/definition"),
            import("../definition"),
            import("../../read/definition"),
            import("../../list/definition"),
          ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(
            changesDef.default.GET,
            data.logger,
          ),
          apiClient.refetchEndpointVariants(trashDef.default.GET, data.logger),
          apiClient.refetchEndpointVariants(
            historyDef.default.GET,
            data.logger,
          ),
          apiClient.refetchEndpointVariants(readDef.default.GET, data.logger),
          apiClient.refetchEndpointVariants(listDef.default.GET, data.logger),
        ]);
      },
    },
  },

  fields: customWidgetObject({
    render: CortexUndoWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      changeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.changeId.label" as const,
        description: "fields.changeId.description" as const,
        columns: 12,
        schema: z.uuid().optional(),
      }),

      // === RESPONSE ===
      undone: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: responseField(scopedTranslation, {
          type: WidgetType.TEXT,
          label: "response.path.content" as const,
          schema: z.string(),
        }),
      }),
      left: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          columns: 12,
          usage: { response: true },
          children: {
            path: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.path.content" as const,
              schema: z.string(),
            }),
            reason: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.reason.content" as const,
              schema: z.string(),
            }),
          },
        }),
      }),
      // The changeId of this undo: undo it to have the changes back.
      undoId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.undoId.content" as const,
        schema: z.uuid().nullable(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "undo.success.title" as const,
    description: "undo.success.description" as const,
  },

  examples: {
    requests: {
      lastOfThisChat: {},
      default: { changeId: "4f9c2b1e-7a3d-4c8e-9b2a-1d5e6f7a8b9c" },
    },
    responses: {
      default: {
        undone: ["/documents/lisbon/plan.md", "/documents/lisbon/old-plan.md"],
        left: [],
        undoId: "9d2e4f6a-1b3c-4d5e-8f7a-2b4c6d8e0f1a",
      },
    },
  },
});

export type CortexUndoResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
