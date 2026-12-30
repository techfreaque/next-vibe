import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { Languages } from "next-vibe/core/i18n/core/config";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { paginationField } from "next-vibe/unified-ui/widgets/containers/pagination/types";
import { z } from "zod";

import {
  newsletterCompanyField,
  newsletterWorkspaceRoles,
  platformNewsletterField,
} from "../scope-field";
import { scopedTranslation } from "./i18n";

const render = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.NewsletterRecipientsWidget })),
);
const failure = { title: "title", description: "failed" } as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["newsletter", "recipients"],
  aliases: ["newsletter-recipients"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "newsletter",
  subCategory: "Subscriptions",
  icon: "users",
  tags: ["title"],
  allowedRoles: [...newsletterWorkspaceRoles],
  ui: { scope: "company" },
  options: { formOptions: { autoSubmit: true, debounceMs: 250 } },
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      companyId: newsletterCompanyField(scopedTranslation, "title"),
      platformNewsletter: platformNewsletterField(scopedTranslation, "title"),
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "search",
        schema: z.string().trim().max(254).default(""),
      }),
      language: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "title",
        includeInCacheKey: true,
        schema: z.enum(Languages).optional(),
      }),
      sender: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z
          .object({ name: z.string(), email: z.string().nullable() })
          .optional(),
      }),
      byLanguage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.array(
          z.object({ language: z.enum(Languages), count: z.number() }),
        ),
      }),
      audience: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.number(),
      }),
      recipients: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.array(
          z.object({ email: z.string(), language: z.enum(Languages) }),
        ),
      }),
      paginationInfo: paginationField(),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failure,
    [EndpointErrorTypes.FORBIDDEN]: failure,
    [EndpointErrorTypes.SERVER_ERROR]: failure,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure,
    [EndpointErrorTypes.VALIDATION_FAILED]: failure,
    [EndpointErrorTypes.NOT_FOUND]: failure,
    [EndpointErrorTypes.CONFLICT]: failure,
    [EndpointErrorTypes.NETWORK_ERROR]: failure,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure,
  },
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: {
      default: { search: "", paginationInfo: { page: 1, limit: 50 } },
    },
    responses: {
      default: {
        audience: 1,
        byLanguage: [{ language: Languages.EN, count: 1 }],
        recipients: [{ email: "reader@example.com", language: Languages.EN }],
        paginationInfo: { totalCount: 1, pageCount: 1 },
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["newsletter", "recipients"],
  aliases: ["newsletter-reader-preference"],
  title: "savePreference",
  titleShort: "savePreference",
  description: "preferenceHelp",
  category: "newsletter",
  subCategory: "Subscriptions",
  icon: "user-check",
  tags: ["title"],
  allowedRoles: [...newsletterWorkspaceRoles],
  ui: { scope: "company" },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((m) => ({
        default: m.NewsletterReaderPreference,
      })),
    ),
    usage: { request: "data", response: true },
    children: {
      companyId: newsletterCompanyField(scopedTranslation, "title"),
      email: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.EMAIL,
        label: "email",
        schema: z.string().trim().pipe(z.email()),
      }),
      consent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "consent",
        schema: z.boolean().default(false),
      }),
      savedEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "email",
        schema: z.email(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failure,
    [EndpointErrorTypes.FORBIDDEN]: failure,
    [EndpointErrorTypes.SERVER_ERROR]: failure,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure,
    [EndpointErrorTypes.VALIDATION_FAILED]: failure,
    [EndpointErrorTypes.NOT_FOUND]: failure,
    [EndpointErrorTypes.CONFLICT]: failure,
    [EndpointErrorTypes.NETWORK_ERROR]: failure,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure,
  },
  successTypes: { title: "savePreference", description: "preferenceHelp" },
  examples: {
    requests: {
      default: {
        companyId: "10000000-0000-4000-8000-000000000033",
        email: "reader@example.test",
        consent: true,
      },
    },
    responses: { default: { savedEmail: "reader@example.test" } },
  },
});

export type NewsletterReaderPreferenceInput = typeof POST.types.RequestOutput;
export type NewsletterReaderPreferenceOutput = typeof POST.types.ResponseOutput;

export type NewsletterRecipientsInput = typeof GET.types.RequestOutput;
export type NewsletterRecipientsOutput = typeof GET.types.ResponseOutput;

const definitions = { GET, POST };
export default definitions;
