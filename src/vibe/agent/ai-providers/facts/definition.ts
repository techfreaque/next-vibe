import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";

import { providerChangeRoles } from "../shared";
import { scopedTranslation } from "./i18n";
import { providerFactsSchema } from "./schema";

const ProviderFactsWidget = lazyWidget(() =>
  import("./widget").then(({ ProviderFactsForm }) => ({
    default: ProviderFactsForm,
  })),
);

const invalid = {
  title: "errors.invalid",
  description: "errors.invalid",
} as const;
const failed = {
  title: "errors.failed",
  description: "errors.failed",
} as const;
const adminsOnly = {
  title: "errors.adminsOnly",
  description: "errors.adminsOnly",
} as const;
const { shape } = providerFactsSchema;

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["vibe", "agent", "ai-providers", "facts"],
  aliases: ["ai-provider-facts"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "ai",
  subCategory: "Tools",
  icon: "globe",
  tags: ["title"],
  allowedRoles: providerChangeRoles,
  successTypes: { title: "title", description: "saved" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: invalid,
    [EndpointErrorTypes.NETWORK_ERROR]: failed,
    [EndpointErrorTypes.UNAUTHORIZED]: adminsOnly,
    [EndpointErrorTypes.FORBIDDEN]: adminsOnly,
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.unknownProvider",
      description: "errors.unknownProvider",
    },
    [EndpointErrorTypes.SERVER_ERROR]: failed,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failed,
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsaved",
      description: "errors.unsaved",
    },
    [EndpointErrorTypes.CONFLICT]: invalid,
  },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, providers] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(providers.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: ProviderFactsWidget,
    usage: { request: "data", response: true },
    children: {
      provider: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "provider",
        description: "providerHint",
        schema: shape.provider,
      }),
      country: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "country",
        schema: shape.country.optional(),
      }),
      agreement: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "agreement",
        schema: shape.agreement.optional(),
      }),
      agreementDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "agreementDate",
        schema: shape.agreementDate.optional(),
      }),
      agreementUrl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "agreementUrl",
        description: "agreementUrlHint",
        schema: shape.agreementUrl.optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "note",
        description: "noteHint",
        schema: shape.note.optional(),
      }),
      facts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: providerFactsSchema,
      }),
    },
  }),
  examples: {
    requests: {
      default: {
        provider: "OPENROUTER_API_KEY",
        country: "DE",
        agreement: "signed",
        agreementDate: "2026-11-02",
      },
    },
    responses: {
      default: {
        facts: {
          provider: "OPENROUTER_API_KEY",
          country: "DE",
          agreement: "signed",
          agreementDate: "2026-11-02",
          agreementUrl: null,
          note: null,
        },
      },
    },
  },
});

export type ProviderFactsRequest = typeof PATCH.types.RequestOutput;
export type ProviderFactsResponse = typeof PATCH.types.ResponseOutput;
export default { PATCH };
