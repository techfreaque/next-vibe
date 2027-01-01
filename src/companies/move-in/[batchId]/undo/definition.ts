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

import { common } from "../../fields";
import { scopedTranslation } from "../../i18n";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["companies", "move-in", "[batchId]", "undo"],
  aliases: ["move-in-undo"],
  title: "undo",
  titleShort: "undo",
  description: "undoDescription",
  icon: "rotate-ccw",
  ui: { kind: "action", scope: "company" },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("../../widget").then((m) => ({ default: m.MoveInUndoWidget })),
    ),
    usage: { request: "urlPathParams", response: true },
    children: {
      batchId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "history",
        hidden: true,
        schema: z.uuid(),
      }),
      removed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "removed",
        schema: z.number().int(),
      }),
      kept: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "kept",
        schema: z.number().int(),
      }),
    },
  }),
  successTypes: { title: "undo", description: "undoDescription" },
  examples: {
    urlPathParams: {
      default: { batchId: "00000000-0000-4000-8000-000000000003" },
    },
    responses: { default: { removed: 3, kept: 0 } },
  },
});

export default { POST } as const;
