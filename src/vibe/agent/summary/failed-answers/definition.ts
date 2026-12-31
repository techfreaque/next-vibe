import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import { ADVICES, FAILED_ANSWERS_ALIAS, FAILURES } from "./constants";

const FailedAnswersWidget = lazyWidget(() =>
  import("./widget").then(({ FailedAnswers }) => ({ default: FailedAnswers })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "failures.at",
});

const { GET } = createEndpoint({
  method: Methods.GET,
  path: ["vibe", "agent", "summary", "failed-answers"],
  aliases: [FAILED_ANSWERS_ALIAS],
  title: "failures.title",
  titleShort: "failures.title",
  description: "failures.description",
  scopedTranslation,
  allowedRoles: [UserRole.ADMIN],
  category: "ai",
  icon: "alert-triangle",
  tags: ["title"],
  ui: { kind: "dashboard" },
  fields: customWidgetObject({
    render: FailedAnswersWidget,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "failures.at",
        figures: "failures.title",
      }),
      failure: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "failures.kind",
        description: "failures.kindHint",
        schema: z.enum(FAILURES).optional(),
      }),
      model: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "failures.model",
        schema: z.string().max(200).optional(),
      }),
      provider: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "failures.provider",
        schema: z.string().max(80).optional(),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "failures.reason",
        schema: z.string().max(300).optional(),
      }),
      advice: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "failures.next",
        schema: z.enum(ADVICES).optional(),
      }),
      reasons: senseFigureField(scopedTranslation, "records", {
        label: "failures.reasonsList",
      }),
      byModel: senseFigureField(scopedTranslation, "records", {
        label: "failures.byModel",
      }),
      answers: senseFigureField(scopedTranslation, "records", {
        label: "failures.answers",
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },
  successTypes: {
    title: "failures.title",
    description: "failures.description",
  },
  examples: {
    requests: { default: {}, account: { failure: "account" } },
    responses: { default: {}, account: {} },
  },
});

export type FailedAnswersRequest = typeof GET.types.RequestOutput;
export type FailedAnswersResponse = typeof GET.types.ResponseOutput;
export default { GET };
