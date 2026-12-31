/**
 * Leads List API Route Definition
 * Defines endpoint for listing leads with filtering and pagination
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  SpacingSize,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import {
  Countries,
  CountriesOptions,
  Languages,
  LanguagesOptions,
} from "next-vibe/core/i18n/core/config";
import {
  EmailCampaignStage,
  EmailCampaignStageOptions,
  LeadSortField,
  LeadSource,
  LeadSourceOptions,
  LeadStatus,
  LeadStatusFilter,
  LeadStatusOptions,
  SortOrder,
} from "next-vibe/identity/lead/enum";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  objectField,
  objectOptionalField,
  requestField,
  responseArrayField,
  responseField,
  widgetField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { paginationField } from "next-vibe/unified-ui/widgets/containers/pagination/types";
import { z } from "zod";

import leadDetail from "../[id]/definition";
import {
  BotFamily,
  LeadChannelFilter,
  LeadDeviceFilter,
} from "../analytics/enum";
import { leadDrillFields, leadSegmentFields } from "../analytics/filters";
import { acquisitionLeadRow } from "../growth/acquisition";
import {
  acquisitionCurrencyField,
  acquisitionFilterFields,
} from "../growth/acquisition-fields";
import {
  leadsLocationFiltersContainer,
  leadsSortingOptionsContainer,
  leadsStatusFiltersContainer,
} from "../shared-filter-fields";
import { LEADS_LIST_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";
import { leadListIncludeBotsSchema } from "./selection-actions";

/** Soft status colours, same tones as the lead widgets' status pills. */
const tone = {
  info: "border-transparent rounded-full bg-info/10 text-info",
  warning: "border-transparent rounded-full bg-warning/10 text-warning",
  success: "border-transparent rounded-full bg-success/10 text-success",
  danger: "border-transparent rounded-full bg-destructive/10 text-destructive",
  muted: "border-transparent rounded-full bg-muted text-muted-foreground",
};
type LeadStatusKey = (typeof LeadStatus)[keyof typeof LeadStatus];
const leadStatusTone: Record<LeadStatusKey, string> = {
  [LeadStatus.NEW]: tone.info,
  [LeadStatus.PENDING]: tone.warning,
  [LeadStatus.CAMPAIGN_RUNNING]: tone.info,
  [LeadStatus.WEBSITE_USER]: tone.info,
  [LeadStatus.NEWSLETTER_SUBSCRIBER]: tone.info,
  [LeadStatus.IN_CONTACT]: tone.warning,
  [LeadStatus.SIGNED_UP]: tone.success,
  [LeadStatus.SUBSCRIPTION_CONFIRMED]: tone.success,
  [LeadStatus.UNSUBSCRIBED]: tone.muted,
  [LeadStatus.BOUNCED]: tone.danger,
  [LeadStatus.INVALID]: tone.danger,
};
/** Neutral tag for descriptive enums (source, country, stage). */
const neutralBadge =
  "border-transparent rounded-full bg-muted font-normal text-muted-foreground";

const LeadsListContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LeadsListContainer })),
);

const fields = customWidgetObject({
  render: LeadsListContainer,
  usage: { request: "data", response: true } as const,
  children: {
    title: widgetField(scopedTranslation, {
      type: WidgetType.TITLE,
      label: "get.title",
      getCount: (responseData: {
        data?: { paginationInfo?: { total?: number } };
      }) => responseData?.data?.paginationInfo?.total,
      className: "mr-auto",
      usage: { request: "data", response: true },
      inline: true,
    }),

    backButton: backButton(scopedTranslation, {
      usage: { request: "data", response: true },
      inline: true,
    }),

    submitButton: widgetField(scopedTranslation, {
      type: WidgetType.SUBMIT_BUTTON,
      text: "get.actions.refresh",
      loadingText: "get.actions.refreshing",
      icon: "refresh-cw",
      variant: "ghost",
      size: "sm",
      inline: true,
      usage: { request: "data", response: true },
    }),

    // Separator between buttons and content
    separator: widgetField(scopedTranslation, {
      type: WidgetType.SEPARATOR,
      spacingTop: SpacingSize.RELAXED,
      spacingBottom: SpacingSize.RELAXED,
      usage: { request: "data", response: true },
    }),

    // === STATUS & CAMPAIGN FILTERS (with Search) ===
    statusFilters: leadsStatusFiltersContainer,

    // === LOCATION FILTERS ===
    locationFilters: leadsLocationFiltersContainer,

    acquisitionFilters: objectOptionalField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      title: "acquisition.title",
      usage: { request: "data" },
      children: acquisitionFilterFields,
    }),
    acquisitionCurrency: acquisitionCurrencyField,

    // === ANALYTICS DRILL-DOWN FILTERS (same names as the lead reports) ===
    ...leadSegmentFields,
    ...leadDrillFields,

    // === BOT / CRAWLER VISIBILITY FILTER ===
    includeBots: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "get.includeBots.label",
      description: "get.includeBots.description",
      columns: 3,
      schema: leadListIncludeBotsSchema,
    }),

    // === SORTING OPTIONS ===
    sortingOptions: leadsSortingOptionsContainer,

    // === FORM ALERT (shows validation and API errors) ===
    formAlert: widgetField(scopedTranslation, {
      type: WidgetType.FORM_ALERT,
      order: 3.5,
      usage: { request: "data" },
    }),

    // === RESPONSE FIELDS ===
    response: objectField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      title: "get.response.title",
      description: "get.response.description",
      layoutType: LayoutType.GRID,
      columns: 12,
      order: 4,
      usage: { response: true },
      children: {
        leads: responseArrayField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          columns: 12,
          child: objectField(scopedTranslation, {
            type: WidgetType.CONTAINER,
            layoutType: LayoutType.GRID,
            columns: 12,
            usage: { response: true },
            children: {
              email: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "get.response.leads.email",
                schema: z.string().nullable(),
              }),
              businessName: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "get.response.leads.businessName",
                schema: z.string(),
              }),
              contactName: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "get.response.leads.contactName",
                schema: z.string().nullable(),
              }),
              country: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                label: "get.response.leads.country",
                className: neutralBadge,
                enumOptions: CountriesOptions,
                schema: z.enum(Countries),
              }),
              language: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                label: "get.response.leads.language",
                enumOptions: LanguagesOptions,
                schema: z.enum(Languages),
              }),
              acceptLanguage: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "get.response.leads.acceptLanguage",
                schema: z.string().nullable().optional(),
              }),
              acceptLanguages: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "get.response.leads.acceptLanguages",
                schema: z.string().nullable().optional(),
              }),
              status: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                label: "get.response.leads.status",
                enumOptions: LeadStatusOptions,
                getClassName: (value: LeadStatusKey) => leadStatusTone[value],
                schema: z.enum(LeadStatus),
              }),
              source: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                label: "get.response.leads.source",
                className: neutralBadge,
                enumOptions: LeadSourceOptions,
                schema: z.enum(LeadSource).nullable(),
              }),
              acquisition: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "acquisition.title",
                schema: acquisitionLeadRow.optional(),
              }),
              triage: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "get.response.leads.triage",
                schema: z
                  .object({
                    botFamily: z.enum(BotFamily),
                    channelType: z.enum(LeadChannelFilter),
                    channel: z.string().nullable(),
                    source: z.string().nullable(),
                    referrerHost: z.string().nullable(),
                    landingPath: z.string().nullable(),
                    refCode: z.string().nullable(),
                    ipPrefix: z.string().nullable(),
                    uaFingerprint: z.string().nullable(),
                    device: z.enum(LeadDeviceFilter),
                    browser: z.string().nullable(),
                    os: z.string().nullable(),
                    geoCountry: z.string().nullable(),
                    signedUp: z.boolean(),
                    emailConfirmed: z.boolean(),
                    chatted: z.boolean(),
                    paid: z.boolean(),
                  })
                  .optional(),
              }),
              currentCampaignStage: responseField(scopedTranslation, {
                type: WidgetType.BADGE,
                label: "get.response.leads.currentCampaignStage",
                className: neutralBadge,
                enumOptions: EmailCampaignStageOptions,
                schema: z.enum(EmailCampaignStage).nullable(),
              }),
              createdAt: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "get.response.leads.createdAt",
                fieldType: FieldDataType.DATETIME,
                schema: z.coerce.date(),
              }),
              phone: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                schema: z.string().nullable(),
              }),
              website: responseField(scopedTranslation, {
                type: WidgetType.LINK,
                schema: z.string().nullable(),
              }),
              notes: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                schema: z.string().nullable(),
              }),
              convertedUserId: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                schema: z.string().nullable(),
              }),
              convertedAt: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                fieldType: FieldDataType.DATETIME,
                schema: z.coerce.date().nullable(),
              }),
              signedUpAt: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                fieldType: FieldDataType.DATETIME,
                schema: z.coerce.date().nullable(),
              }),
              subscriptionConfirmedAt: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                fieldType: FieldDataType.DATETIME,
                schema: z.coerce.date().nullable(),
              }),
              emailsSent: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "get.response.leads.emailsSent",
                schema: z.coerce.number(),
              }),
              lastEmailSentAt: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                fieldType: FieldDataType.DATETIME,
                schema: z.coerce.date().nullable(),
              }),
              unsubscribedAt: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                fieldType: FieldDataType.DATETIME,
                schema: z.coerce.date().nullable(),
              }),
              emailsOpened: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                schema: z.coerce.number(),
              }),
              emailsClicked: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                schema: z.coerce.number(),
              }),
              lastEngagementAt: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                fieldType: FieldDataType.DATETIME,
                schema: z.coerce.date().nullable(),
              }),
              metadata: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                schema: z.record(
                  z.string(),
                  z.union([z.string(), z.number(), z.boolean(), z.null()]),
                ),
              }),
              updatedAt: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                fieldType: FieldDataType.DATETIME,
                schema: z.coerce.date(),
              }),
              id: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                hidden: true,
                schema: z.string(),
              }),
              linkedLeadsCount: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                schema: z.coerce.number(),
              }),
              hasLinkedUser: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                schema: z.boolean(),
              }),
              isBot: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                schema: z.boolean(),
              }),
              referralCode: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                schema: z.string().nullable(),
              }),
            },
          }),
        }),
      },
    }),

    // === PAGINATION INFO (Editable controls + display in one row) ===
    paginationInfo: paginationField({
      order: 5,
    }),

    // === DRILL SUMMARY (only when report filters are active) ===
    drillSummary: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "widget.drillTitle",
      schema: z
        .object({
          total: z.number(),
          humans: z.number(),
          signups: z.number(),
          paid: z.number(),
          agents: z.number(),
        })
        .optional(),
    }),

    // === PER-STATUS COUNTS (independent of active status filter) ===
    countsByStatus: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      schema: z
        .object({
          new: z.number(),
          pending: z.number(),
          campaignRunning: z.number(),
          websiteUser: z.number(),
          newsletterSubscriber: z.number(),
          inContact: z.number(),
          signedUp: z.number(),
          subscriptionConfirmed: z.number(),
          unsubscribed: z.number(),
          bounced: z.number(),
          invalid: z.number(),
        })
        .optional(),
    }),
  },
});

/**
 * Get Leads List Endpoint (GET)
 * Retrieves a paginated list of leads with filtering
 */
const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["leads", "list"],
  aliases: [LEADS_LIST_ALIAS],
  allowedRoles: [UserRole.ADMIN],
  defaultWebPinned: [UserRole.ADMIN],

  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "leads",
  subCategory: "Management",
  tags: ["tags.leads", "tags.management"],
  icon: "list",

  fields,

  ui: {
    kind: "collection",
    recordOf: "lead",
    scope: "platform",
    view: {
      // A full check reads the files in changing order and widened this nested
      // path to string in two of three runs.
      rows: "response.leads" as const,
      identity: "id",
      title: "email",
      presentation: {
        priority: ["status", "businessName", "createdAt", "source"],
      },
      columns: [
        "email",
        "businessName",
        "status",
        "source",
        "currentCampaignStage",
        "country",
        "emailsSent",
        "createdAt",
      ],
      filters: [
        "statusFilters.search",
        "statusFilters.status",
        "statusFilters.source",
        "statusFilters.currentCampaignStage",
        "locationFilters.country",
        "referrerHost",
      ],
      paging: {
        kind: "page",
        page: "paginationInfo.page",
        pageSize: "paginationInfo.limit",
        total: "paginationInfo.totalCount",
      },
      group: {
        field: "status",
        counts: "countsByStatus",
        filter: "statusFilters.status",
      },
      savable: ["statusFilters.status", "statusFilters.source"],
      presets: [
        {
          id: "new",
          title: "widget.tabNew",
          request: { "statusFilters.status": [LeadStatusFilter.NEW] },
        },
        {
          id: "campaign",
          title: "widget.tabCampaign",
          request: {
            "statusFilters.status": [LeadStatusFilter.CAMPAIGN_RUNNING],
          },
        },
        {
          id: "confirmed",
          title: "widget.tabConfirmed",
          request: {
            "statusFilters.status": [LeadStatusFilter.SUBSCRIPTION_CONFIRMED],
          },
        },
        {
          id: "unsubscribed",
          title: "widget.tabUnsubscribed",
          request: { "statusFilters.status": [LeadStatusFilter.UNSUBSCRIBED] },
        },
        {
          id: "bounced",
          title: "widget.tabBounced",
          request: { "statusFilters.status": [LeadStatusFilter.BOUNCED] },
        },
      ],
      open: resourceViewRef(fields, "response.leads", leadDetail.GET, {
        urlPathParams: { id: "id" },
      }),
    },
  },

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 300,
    },
  },

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  examples: {
    requests: {
      default: {
        sortingOptions: {
          sortBy: LeadSortField.CREATED_AT,
          sortOrder: SortOrder.DESC,
        },
        paginationInfo: {
          page: 1,
          limit: 20,
        },
      },
      filtered: {
        sortingOptions: {
          sortBy: LeadSortField.CREATED_AT,
          sortOrder: SortOrder.DESC,
        },
        paginationInfo: {
          page: 1,
          limit: 10,
        },
      },
      customSorting: {
        sortingOptions: {
          sortBy: LeadSortField.BUSINESS_NAME,
          sortOrder: SortOrder.ASC,
        },
        paginationInfo: {
          page: 1,
          limit: 50,
        },
      },
    },
    responses: {
      default: {
        response: {
          leads: [
            {
              id: "123e4567-e89b-12d3-a456-426614174000",
              email: "john@example.com",
              businessName: "Example Corp",
              contactName: "John Doe",
              phone: "+1234567890",
              website: "https://example.com",
              country: Countries.GLOBAL,
              language: Languages.EN,
              status: LeadStatus.NEW,
              source: LeadSource.WEBSITE,
              notes: "Interested in premium features",
              convertedUserId: null,
              convertedAt: null,
              signedUpAt: null,
              subscriptionConfirmedAt: null,
              currentCampaignStage: null,
              emailsSent: 0,
              lastEmailSentAt: null,
              unsubscribedAt: null,
              emailsOpened: 0,
              emailsClicked: 0,
              lastEngagementAt: null,
              metadata: {},
              createdAt: new Date("2023-01-01T00:00:00.000Z"),
              updatedAt: new Date("2023-01-01T00:00:00.000Z"),
              linkedLeadsCount: 0,
              hasLinkedUser: false,
              isBot: false,
              referralCode: null,
            },
          ],
        },
        paginationInfo: {
          totalCount: 100,
          pageCount: 5,
        },
        countsByStatus: {
          new: 10,
          pending: 5,
          campaignRunning: 20,
          websiteUser: 15,
          newsletterSubscriber: 8,
          inContact: 3,
          signedUp: 12,
          subscriptionConfirmed: 7,
          unsubscribed: 10,
          bounced: 5,
          invalid: 5,
        },
      },
      filtered: {
        response: {
          leads: [],
        },
        paginationInfo: {
          totalCount: 0,
          pageCount: 0,
        },
        countsByStatus: {
          new: 0,
          pending: 0,
          campaignRunning: 0,
          websiteUser: 0,
          newsletterSubscriber: 0,
          inContact: 0,
          signedUp: 0,
          subscriptionConfirmed: 0,
          unsubscribed: 0,
          bounced: 0,
          invalid: 0,
        },
      },
      customSorting: {
        response: {
          leads: [
            {
              id: "123e4567-e89b-12d3-a456-426614174001",
              email: "jane@startup.com",
              businessName: "Startup Inc",
              contactName: "Jane Smith",
              phone: "+9876543210",
              website: "https://startup.example.com",
              country: Countries.GLOBAL,
              language: Languages.EN,
              status: LeadStatus.SIGNED_UP,
              source: LeadSource.REFERRAL,
              notes: null,
              convertedUserId: "user-123",
              convertedAt: new Date("2023-06-01T00:00:00.000Z"),
              signedUpAt: new Date("2023-05-15T00:00:00.000Z"),
              subscriptionConfirmedAt: null,
              currentCampaignStage: EmailCampaignStage.FOLLOWUP_1,
              emailsSent: 3,
              lastEmailSentAt: new Date("2023-05-20T00:00:00.000Z"),
              unsubscribedAt: null,
              emailsOpened: 2,
              emailsClicked: 1,
              lastEngagementAt: new Date("2023-05-21T00:00:00.000Z"),
              metadata: {},
              createdAt: new Date("2023-05-01T00:00:00.000Z"),
              updatedAt: new Date("2023-06-01T00:00:00.000Z"),
              linkedLeadsCount: 2,
              hasLinkedUser: true,
              isBot: false,
              referralCode: "FRIEND20",
            },
          ],
        },
        paginationInfo: {
          totalCount: 25,
          pageCount: 1,
        },
      },
    },
  },
});

// Extract types using the new enhanced system
export type LeadListGetRequestTypeInput = typeof GET.types.RequestInput;
export type LeadListGetRequestTypeOutput = typeof GET.types.RequestOutput;
export type LeadListGetResponseTypeInput = typeof GET.types.ResponseInput;
export type LeadListGetResponseTypeOutput = typeof GET.types.ResponseOutput;

/**
 * Export definitions
 */
const definitions = {
  GET,
} as const;
export default definitions;
