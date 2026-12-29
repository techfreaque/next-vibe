import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import type { EndpointLogger } from "next-vibe/logger/types";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import { allowedRoles, errorTypes, statusOptions } from "./metadata";
import { refreshBudgets } from "./refresh";

const StatusResult = lazyWidget(() =>
  import("./status-result").then((m) => ({ default: m.BudgetStatusResult })),
);

export const budgetStatusFields = customWidgetObject({
  usage: { request: "data&urlPathParams", response: true },
  render: StatusResult,
  children: {
    id: requestUrlPathParamsField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      schema: z.uuid(),
    }),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      label: "fields.companyId",
      schema: z.uuid(),
    }),
    status: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      text: "fields.status",
      options: [...statusOptions],
      schema: z.enum(["ACTIVE", "ARCHIVED"]),
    }),
  },
});

export const budgetStatusMeta = {
  scopedTranslation,
  allowedRoles,
  description: "manage.saveDescription",
  category: "finance",
  subCategory: "Monitoring",
  tags: ["tags.finance", "tags.budgets", "tags.planning"],
  ui: { kind: "action", recordOf: "finance-budget", scope: "company" },
  options: {
    mutationOptions: {
      onSuccess: async ({
        logger,
      }: {
        logger: EndpointLogger;
      }): Promise<void> => refreshBudgets(logger),
    },
  },
  fields: budgetStatusFields,
  errorTypes,
  successTypes: {
    title: "manage.saveSuccess",
    description: "manage.saveDescription",
  },
} as const;
