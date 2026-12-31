/** POST: move paid orders on and end the ones that were never paid. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import { cloudErrorTypes } from "../shared/endpoint-basics";

const CloudRunWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CloudRunWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibewerk", "cloud", "run"],
  aliases: ["vibewerk-cloud-run"],
  title: "run.title" as const,
  titleShort: "run.title" as const,
  description: "run.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "play" as const,
  tags: ["tags.cloud" as const],
  allowedRoles: [UserRole.ADMIN],
  fields: customWidgetObject({
    render: CloudRunWidget,
    usage: { response: true },
    children: {
      advanced: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.advanced" as const,
        schema: z.number().int(),
      }),
      expired: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.expired" as const,
        schema: z.number().int(),
      }),
    },
  }),
  errorTypes: cloudErrorTypes,
  successTypes: {
    title: "run.success.title" as const,
    description: "run.success.description" as const,
  },
  examples: { responses: { default: { advanced: 1, expired: 0 } } },
});

export type CloudRunResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
