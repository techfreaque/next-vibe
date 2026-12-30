import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";

import { opsErrorTypes, opsRoles } from "../../fields";
import { scopedTranslation } from "./i18n";
import { errorPartitionStatusSchema } from "./schema";

export const ERROR_PARTITION_ALIAS = "ops-error-partition-status";

const ErrorPartitionWidget = lazyWidget(() => import("./widget"));

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "tooling", "ops", "errors", "partition"],
  aliases: [ERROR_PARTITION_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "devTools",
  subCategory: "serverManagement",
  tags: ["title"],
  icon: "activity",
  allowedRoles: opsRoles,
  fields: customWidgetObject({
    render: ErrorPartitionWidget,
    usage: { request: "data", response: true },
    children: {
      ...collectionSummaryFields(scopedTranslation, "partitions"),
      partitions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "partitions",
        schema: errorPartitionStatusSchema.shape.partitions,
      }),
      registers: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "registers",
        schema: errorPartitionStatusSchema.shape.registers,
      }),
      deployedBaseline: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "baseline",
        schema: errorPartitionStatusSchema.shape.deployedBaseline,
      }),
    },
  }),
  errorTypes: opsErrorTypes,
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        partitions: {
          infra: { open: 1, recent: 0 },
          ai: { open: 2, recent: 1 },
          client: { open: 4, recent: 2 },
          rest: { open: 0, recent: 0 },
        },
        registers: [
          { partition: "ai", name: "zero-ai-1213.md", ready: ["0123456789"] },
        ],
        deployedBaseline: null,
      },
    },
  },
});

export type ErrorPartitionRequest = typeof GET.types.RequestOutput;
export type ErrorPartitionResponse = typeof GET.types.ResponseOutput;

export default { GET };
