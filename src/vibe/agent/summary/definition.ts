import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  SenseDashboardWidgetLazy,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { categorySummarySchema } from "next-vibe/unified-ui/_shared/category-summary";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";
import { AI_SUMMARY_ALIAS } from "./layout";

const dashboard = dashboardFields(scopedTranslation, {
  period: "conversationActivity",
});
const { GET } = createEndpoint({
  method: Methods.GET,
  path: ["vibe", "agent", "summary"],
  aliases: [AI_SUMMARY_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  scopedTranslation,
  allowedRoles: [UserRole.ADMIN],
  category: "ai",
  icon: "bot",
  tags: ["title"],
  ui: { kind: "dashboard" },
  fields: customWidgetObject({
    render: SenseDashboardWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "conversationActivity",
        figures: "title",
      }),
      attention: senseFigureField(scopedTranslation, "status", {
        label: "needsYou",
      }),
      failedAnswers: senseFigureField(scopedTranslation, "scalar", {
        label: "failedAnswers",
      }),
      models: senseFigureField(scopedTranslation, "scalar", {
        label: "models",
      }),
      providers: senseFigureField(scopedTranslation, "scalar", {
        label: "providers",
      }),
      skills: senseFigureField(scopedTranslation, "scalar", {
        label: "skills",
      }),
      conversations: senseFigureField(scopedTranslation, "scalar", {
        label: "conversations",
      }),
      moderation: senseFigureField(scopedTranslation, "status", {
        label: "moderation",
      }),
      summary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: categorySummarySchema(
          z.enum([
            "models",
            "providers",
            "skills",
            "conversations",
            "reported",
          ]),
        ),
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

  successTypes: { title: "title", description: "description" },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        summary: {
          from: "2026-11-19",
          to: "2026-11-25",
          kpis: [
            {
              label: "models",
              format: "number",
              value: 87,
              drill: { alias: "models" },
            },
            {
              label: "providers",
              format: "number",
              value: 9,
              drill: { alias: "models" },
            },
            {
              label: "skills",
              format: "number",
              value: 14,
              drill: { alias: "skills" },
            },
            {
              label: "conversations",
              format: "number",
              value: 37,
              previous: 25,
            },
          ],
          attention: [],
          attentionAvailable: true,
          recent: [],
        },
      },
    },
  },
});
export type AiSummaryRequest = typeof GET.types.RequestOutput;
export type AiSummaryOutput = typeof GET.types.ResponseOutput;
export default { GET };
