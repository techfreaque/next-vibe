import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { EndpointErrorTypes, Methods } from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";

import {
  newsletterCompanyField,
  newsletterWorkspaceRoles,
  platformNewsletterField,
} from "../scope-field";
import { scopedTranslation } from "./i18n";

export const NEWSLETTER_OVERVIEW_ALIAS = "newsletter-overview";

const render = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.NewsletterOverviewWidget })),
);

const failure = { title: "title", description: "failed" } as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["newsletter", "overview"],
  aliases: [NEWSLETTER_OVERVIEW_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "newsletter",
  subCategory: "emailCampaignsStats",
  icon: "mail",
  tags: ["title"],
  allowedRoles: [...newsletterWorkspaceRoles],
  ui: { scope: "company" },
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      companyId: newsletterCompanyField(scopedTranslation, "title"),
      platformNewsletter: platformNewsletterField(scopedTranslation, "title"),
      ...dashboardFields(scopedTranslation, { period: "period" }),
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
    requests: { default: {} },
    responses: {
      default: {
        view: {
          dashboard: NEWSLETTER_OVERVIEW_ALIAS,
          title: "Newsletters and customer email",
          companyId: null,
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
      },
    },
  },
});

export type NewsletterOverviewInput = typeof GET.types.RequestOutput;

const definitions = { GET };
export default definitions;
