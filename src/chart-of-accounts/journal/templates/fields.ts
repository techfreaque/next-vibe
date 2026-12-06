import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

export const companyField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "company",
  includeInCacheKey: true,
  schema: z.uuid(),
  listEndpoint: async () =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
});

export const responseCompanyIdField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "companyId",
  hidden: true,
  schema: z.uuid(),
});

export const templateNameField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "name",
  schema: z.string(),
});

export const templateDescriptionField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "entryDescription",
  schema: z.string(),
});

export const templateResponseIdField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "templateId",
  hidden: true,
  schema: z.uuid(),
});

export const templateCurrencyField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "currency",
  schema: z.string(),
});

export const templateEndpointErrors = {
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized",
    description: "errors.unauthorized",
  },
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation",
    description: "errors.validation",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown",
    description: "errors.unknown",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict",
    description: "errors.conflict",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network",
    description: "errors.network",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound",
    description: "errors.notFound",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsaved",
    description: "errors.unsaved",
  },
} as const;

export const templateExamples = {
  companyId: "00000000-0000-4000-8000-000000000001",
  id: "00000000-0000-4000-8000-000000000030",
  name: "Monthly office rent",
  description: "Office rent",
};
