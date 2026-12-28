import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";

import { opsErrorTypes, opsRoles } from "../../fields";
import { scopedTranslation } from "./i18n";
import { deployStatusSchema } from "./schema";

const DeployStatusWidget = lazyWidget(() => import("./widget"));

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "tooling", "ops", "deploy", "status"],
  aliases: ["ops-deploy-status"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "devTools",
  subCategory: "serverManagement",
  tags: ["title"],
  icon: "activity",
  allowedRoles: opsRoles,
  fields: customWidgetObject({
    render: DeployStatusWidget,
    usage: { response: true },
    children: {
      head: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "head",
        schema: deployStatusSchema.shape.head,
      }),
      nodes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "nodes",
        schema: deployStatusSchema.shape.nodes,
      }),
      activity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "activity",
        schema: deployStatusSchema.shape.activity,
      }),
      testRun: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "testRun",
        schema: deployStatusSchema.shape.testRun,
      }),
      smoke: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "smoke",
        schema: deployStatusSchema.shape.smoke,
      }),
    },
  }),
  errorTypes: opsErrorTypes,
  successTypes: { title: "title", description: "description" },
  examples: {
    responses: {
      default: {
        head: "0123456789abcdef0123456789abcdef01234567",
        nodes: {
          s1: {
            revision: "0123456789abcdef0123456789abcdef01234567",
            startedAt: "2026-12-17T00:00:00Z",
            commitsPending: 0,
          },
          s2: null,
        },
        activity: { stage: "idle", target: null },
        testRun: null,
        smoke: { s1: null, s2: null, combined: null },
      },
    },
  },
});

export default { GET };
