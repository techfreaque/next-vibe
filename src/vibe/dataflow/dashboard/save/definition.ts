/**
 * Save the layout of a dashboard, for yourself or for the whole company.
 * Without blocks the layout goes back to what it was before.
 */

import { z } from "zod";

import { createEndpoint } from "../../../core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "../../../core/definition/enums";
import { UserRole } from "../../../identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "../../../unified-ui/_shared/utils-i18n";
import { scopedTranslation } from "../i18n";
import { LAYOUT_ORIGINS, senseBlocksSchema } from "../schema";
import { DASHBOARD_SAVE_ALIAS } from "./constants";

const { PUT } = createEndpoint({
  scopedTranslation,
  aliases: [DASHBOARD_SAVE_ALIAS] as const,
  method: Methods.PUT,
  path: ["vibe", "dataflow", "dashboard", "save"],
  title: "save.title",
  titleShort: "save.titleShort",
  description: "save.description",
  icon: "bar-chart-3",
  category: "analytics",
  subCategory: "Vibe Sense",
  tags: ["tags.dashboard"],
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.ADMIN,
  ],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      dashboard: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "save.fields.dashboard.label",
        description: "save.fields.dashboard.description",
        schema: z.string().min(1).max(160),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "save.fields.companyId.label",
        description: "save.fields.companyId.description",
        schema: z.uuid().optional(),
      }),
      forCompany: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "save.fields.forCompany.label",
        description: "save.fields.forCompany.description",
        schema: z.boolean().default(false),
      }),
      blocks: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "save.fields.blocks.label",
        description: "save.fields.blocks.description",
        schema: senseBlocksSchema.nullable(),
      }),
      origin: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "save.fields.origin.label",
        schema: z.enum(LAYOUT_ORIGINS),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "save.errors.validation.title",
      description: "save.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "save.errors.unauthorized.title",
      description: "save.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "save.errors.forbidden.title",
      description: "save.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "save.errors.notFound.title",
      description: "save.errors.notFound.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "save.errors.conflict.title",
      description: "save.errors.conflict.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "save.errors.network.title",
      description: "save.errors.network.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "save.errors.server.title",
      description: "save.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "save.errors.unknown.title",
      description: "save.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "save.errors.unsavedChanges.title",
      description: "save.errors.unsavedChanges.description",
    },
  },
  successTypes: {
    title: "save.success.title",
    description: "save.success.description",
  },
  examples: {
    requests: {
      default: {
        dashboard: "sales-dashboard",
        blocks: [
          {
            id: "open-quotes",
            source: { tool: "sales-figures", figure: "openQuotes" },
            display: "tile",
            width: 3,
          },
        ],
      },
    },
    responses: { default: { origin: "own" } },
  },
});

const definitions = { PUT };
export default definitions;
