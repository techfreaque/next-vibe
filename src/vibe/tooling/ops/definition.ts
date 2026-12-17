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

import { opsErrorTypes, opsRoles } from "./fields";
import { scopedTranslation } from "./i18n";
import { operationsSnapshotSchema } from "./schema";

const OperationsWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "tooling", "ops"],
  aliases: ["ops-context"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "devTools",
  subCategory: "serverManagement",
  tags: ["title"],
  icon: "activity",
  allowedRoles: opsRoles,
  fields: customWidgetObject({
    render: OperationsWidget,
    usage: { request: "data", response: true },
    children: {
      sourceInstance: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "instance",
        description: "instanceDescription",
        schema: z.string().trim().min(1).max(128).optional(),
      }),
      refreshQuota: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "refresh",
        description: "refreshDescription",
        schema: z.boolean().optional(),
      }),
      snapshot: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "snapshot",
        schema: operationsSnapshotSchema,
      }),
    },
  }),
  errorTypes: opsErrorTypes,
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: { default: {}, remote: { sourceInstance: "primary" } },
    responses: {
      default: {
        snapshot: {
          capturedAt: "2026-12-01T10:00:00Z",
          instance: "production",
          localInstance: "development",
          errorSource: "endpoint",
          tasks: { data: { tasks: [], total: 0 } },
          agents: { data: { agents: [] } },
          quota: { data: { providers: [], recommend: null } },
          errors: { data: { open: 8, recent: 2 } },
          deploy: {
            data: {
              head: "cafebabe",
              deployed: null,
              commitsAhead: null,
              startedAt: null,
            },
          },
        },
      },
    },
  },
});

export type OperationsRequest = typeof POST.types.RequestOutput;
export type OperationsResponse = typeof POST.types.ResponseOutput;

export default { POST };
