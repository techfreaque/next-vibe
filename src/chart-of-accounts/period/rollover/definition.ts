/**
 * Chart of Accounts - Period Rollover Definition
 * POST (admin, cron): open the next accounting period of every company whose
 * latest one ends soon. Client+server safe. No server imports.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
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
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const render = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CoaPeriodRolloverWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "period", "rollover"],
  aliases: ["coa-period-rollover"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "accounting",
  subCategory: "Periods",
  icon: "clock",
  tags: ["post.tag"],
  // Runs over every company's books, so platform admins and the scheduler only.
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CRON_ALLOWED,
    UserRole.AI_ASKS_FIRST,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.dryRun.label",
        description: "post.fields.dryRun.description",
        columns: 12,
        schema: z.boolean().optional().default(false),
      }),
      opened: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            companyName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.company",
              schema: z.string(),
            }),
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.period",
              schema: z.string(),
            }),
            startDate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.startDate",
              schema: z.string(),
            }),
            endDate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.endDate",
              schema: z.string(),
            }),
          },
        }),
      }),
      failedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.failedCount",
        schema: z.number().int(),
      }),
      dryRunApplied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.dryRun",
        schema: z.boolean(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title",
      description: "post.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title",
      description: "post.errors.forbidden.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title",
      description: "post.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
  },

  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },

  examples: {
    requests: { default: { dryRun: true } },
    responses: {
      default: {
        opened: [
          {
            companyName: "Example Ltd",
            name: "2027",
            startDate: "2027-01-01",
            endDate: "2027-12-31",
          },
        ],
        failedCount: 0,
        dryRunApplied: true,
      },
    },
  },
});

export type CoaPeriodRolloverRequestOutput = typeof POST.types.RequestOutput;
export type CoaPeriodRolloverResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
