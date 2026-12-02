/**
 * Lead Detail & Edit Widgets
 * - LeadDetailContainer: Tabbed view (Overview + Details + Identity) for GET endpoint
 * - LeadEditContainer: Tabbed edit form for PATCH endpoint
 */

"use client";
import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  CountriesArr,
  CountriesOptions,
  LanguagesArr,
  LanguagesOptions,
} from "next-vibe/core/i18n/core/config";
import {
  formatDate,
  formatSimpleDate,
} from "next-vibe/core/i18n/core/localization-utils";
import {
  DeviceType,
  EmailCampaignStage,
  EmailCampaignStageOptions,
  LeadSource,
  LeadSourceOptions,
  LeadStatus,
  LeadStatusOptions,
} from "next-vibe/identity/lead/enum";
import {
  type LeadsT,
  scopedTranslation as leadsScopedTranslation,
} from "next-vibe/identity/lead/i18n";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { Check } from "next-vibe/ui/components/icons/Check";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { CreditCard } from "next-vibe/ui/components/icons/CreditCard";
import { ExternalLink as ExternalLinkIcon } from "next-vibe/ui/components/icons/ExternalLink";
import { Globe } from "next-vibe/ui/components/icons/Globe";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { MoreHorizontal } from "next-vibe/ui/components/icons/MoreHorizontal";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { Phone } from "next-vibe/ui/components/icons/Phone";
import { Save } from "next-vibe/ui/components/icons/Save";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Send } from "next-vibe/ui/components/icons/Send";
import { Target } from "next-vibe/ui/components/icons/Target";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Li } from "next-vibe/ui/components/li";
import { ExternalLink } from "next-vibe/ui/components/link";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { Ol } from "next-vibe/ui/components/ol";
import { ProgressBlock } from "next-vibe/ui/components/progress-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Separator } from "next-vibe/ui/components/separator";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { Textarea } from "next-vibe/ui/components/textarea";
import { P } from "next-vibe/ui/components/typography";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  RelatedEntitiesPanel,
  type RelatedEntityItem,
  useRelatedEntityNavigation,
} from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetContext,
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { parseFormDate } from "next-vibe/unified-ui/widgets/form-fields/_shared/date-value";
import React, { useCallback, useEffect, useId, useRef, useState } from "react";

import { configScopedTranslation } from "@/env/i18n";
import leadsListDefinitions from "@/leads/list/definition";
import leadsSearchDefinitions from "@/leads/search/definition";
import { scopedTranslation as newsletterI18n } from "@/newsletter/i18n";

import { isBotFamily, LeadChannelFilter } from "../analytics/enum";
import {
  dimensionValueLabel,
  useLeadAnalyticsT,
  useLeadDrill,
} from "../analytics/widget-parts";
import { referrerLabel } from "../growth/referrer-label";
import type { LeadGetResponseOutput } from "./definition";
import definition from "./definition";
import { LeadLinkEvidence } from "./enum";

// ─── Enum type helpers ────────────────────────────────────────────────────────

/**
 * Drop null-valued entries from a metadata record so it matches the form field's
 * `Record<string, string | number | boolean>` type (which does not allow null).
 */
function stripNullValues(
  record: Record<string, string | number | boolean | null> | null | undefined,
): Record<string, string | number | boolean> | undefined {
  if (!record) {
    return undefined;
  }
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(record)) {
    if (value !== null) {
      out[key] = value;
    }
  }
  return out;
}

type LeadStatusValue = (typeof LeadStatus)[keyof typeof LeadStatus];
type LeadSourceValue = (typeof LeadSource)[keyof typeof LeadSource];
type EmailCampaignStageValue =
  (typeof EmailCampaignStage)[keyof typeof EmailCampaignStage];
type CountryValue = (typeof CountriesArr)[number];
type LanguageValue = (typeof LanguagesArr)[number];

function asLeadStatus(v: string): LeadStatusValue | undefined {
  const values = Object.values(LeadStatus) as string[];
  return values.includes(v) ? (v as LeadStatusValue) : undefined;
}

function asLeadSource(v: string): LeadSourceValue | undefined {
  const values = Object.values(LeadSource) as string[];
  return values.includes(v) ? (v as LeadSourceValue) : undefined;
}

function asEmailCampaignStage(v: string): EmailCampaignStageValue | undefined {
  const values = Object.values(EmailCampaignStage) as string[];
  return values.includes(v) ? (v as EmailCampaignStageValue) : undefined;
}

function asCountry(v: string): CountryValue | undefined {
  return (CountriesArr as readonly string[]).includes(v)
    ? (v as CountryValue)
    : undefined;
}

function asLanguage(v: string): LanguageValue | undefined {
  return (LanguagesArr as readonly string[]).includes(v)
    ? (v as LanguageValue)
    : undefined;
}

// ─── Constants ───────────────────────────────────────────────────────────────

type PillVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "muted";

const STATUS_VARIANT: Record<string, PillVariant> = {
  [LeadStatus.NEW]: "info",
  [LeadStatus.PENDING]: "warning",
  [LeadStatus.CAMPAIGN_RUNNING]: "default",
  [LeadStatus.WEBSITE_USER]: "info",
  [LeadStatus.NEWSLETTER_SUBSCRIBER]: "info",
  [LeadStatus.IN_CONTACT]: "warning",
  [LeadStatus.SIGNED_UP]: "success",
  [LeadStatus.SUBSCRIPTION_CONFIRMED]: "success",
  [LeadStatus.UNSUBSCRIBED]: "muted",
};

const DEVICE_VARIANT: Record<string, PillVariant> = {
  [DeviceType.DESKTOP]: "info",
  [DeviceType.MOBILE]: "success",
  [DeviceType.TABLET]: "default",
  [DeviceType.BOT]: "danger",
  [DeviceType.UNKNOWN]: "muted",
};

const CAMPAIGN_FUNNEL_STAGE_KEYS = [
  {
    key: EmailCampaignStage.NOT_STARTED,
    labelKey: "widget.stageNotStarted" as const,
  },
  { key: EmailCampaignStage.INITIAL, labelKey: "widget.stageInitial" as const },
  {
    key: EmailCampaignStage.FOLLOWUP_1,
    labelKey: "widget.stageFollowup1" as const,
  },
  {
    key: EmailCampaignStage.FOLLOWUP_2,
    labelKey: "widget.stageFollowup2" as const,
  },
  {
    key: EmailCampaignStage.FOLLOWUP_3,
    labelKey: "widget.stageFollowup3" as const,
  },
  { key: EmailCampaignStage.NURTURE, labelKey: "widget.stageNurture" as const },
  {
    key: EmailCampaignStage.REACTIVATION,
    labelKey: "widget.stageReactivation" as const,
  },
];

// ─── Shared sub-components ────────────────────────────────────────────────────

function CopyButton({
  text,
  label,
}: {
  text: string;
  label?: string;
}): React.JSX.Element {
  const [copied, setCopied] = useState(false);
  const logger = useWidgetLogger();
  const handleCopy = useCallback((): void => {
    void copyToClipboard(text, logger).then((success) => {
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
      return undefined;
    });
  }, [text, logger]);
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleCopy}
      className="h-6 px-1.5 gap-1 text-muted-foreground hover:text-foreground"
      title={label ?? text}
    >
      {copied ? (
        <CheckCircle className="h-3 w-3 text-success" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
    </Button>
  );
}

function CampaignFunnel({
  currentStage,
}: {
  currentStage: string | null | undefined;
}): React.JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const currentIndex = CAMPAIGN_FUNNEL_STAGE_KEYS.findIndex(
    (s) => s.key === currentStage,
  );
  return (
    <Div className="flex items-center gap-0.5 flex-wrap">
      {CAMPAIGN_FUNNEL_STAGE_KEYS.map((stage, idx) => {
        const isCurrent = stage.key === currentStage;
        const isPast = currentIndex >= 0 && idx < currentIndex;
        return (
          <React.Fragment key={stage.key}>
            <Div
              className={cn(
                "flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border transition-colors",
                isCurrent
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : isPast
                    ? "bg-success/10 text-success border-success/30"
                    : "bg-muted/50 text-muted-foreground border-transparent",
              )}
              title={t(stage.labelKey)}
            >
              {isPast && <Check className="h-2.5 w-2.5" />}
              {isCurrent && <Target className="h-2.5 w-2.5" />}
              <Span>{t(stage.labelKey)}</Span>
            </Div>
            {idx < CAMPAIGN_FUNNEL_STAGE_KEYS.length - 1 && (
              <ChevronRight className="h-3 w-3 text-muted-foreground/50 flex-shrink-0" />
            )}
          </React.Fragment>
        );
      })}
    </Div>
  );
}

function daysSince(date: Date | string | null | undefined): number | null {
  if (!date) {
    return null;
  }
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) {
    return null;
  }
  return Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
}

// ─── KPI row ──────────────────────────────────────────────────────────────────

function LeadKpis({
  data,
  traffic,
  locale,
  t,
  leadsT,
}: {
  data: NonNullable<LeadGetResponseOutput["lead"]>;
  traffic: LeadGetResponseOutput["traffic"];
  locale: CountryLanguage;
  t: ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;
  leadsT: LeadsT;
}): React.JSX.Element {
  const st = useLeadAnalyticsT(locale);
  const { campaignTracking, engagement, metadata } = data;
  const sent = campaignTracking.emailsSent;
  const opened = engagement.emailsOpened;
  // An untracked first touch falls back to the recorded lead source.
  const firstTouch = traffic
    ? traffic.channel && traffic.channel !== "direct"
      ? traffic.channel
      : traffic.channelType &&
          traffic.channelType !== LeadChannelFilter.UNATTRIBUTED
        ? dimensionValueLabel(traffic.channelType, st)
        : null
    : null;
  const firstTouchHint = traffic
    ? traffic.referrerHost || traffic.landingPath || undefined
    : undefined;
  const createdAt = new Date(metadata.createdAt);
  const ageDays = daysSince(createdAt);
  return (
    <MetricGrid columns={4}>
      <MetricCard
        label={t("widget.kpiFirstTouch")}
        value={
          firstTouch ??
          (campaignTracking.source
            ? leadsT(campaignTracking.source)
            : t("widget.notTracked"))
        }
        description={
          firstTouchHint ??
          (firstTouch && campaignTracking.source
            ? leadsT(campaignTracking.source)
            : undefined)
        }
      />
      <MetricCard
        label={t("widget.kpiStage")}
        value={
          campaignTracking.currentCampaignStage
            ? leadsT(campaignTracking.currentCampaignStage)
            : t("widget.stageNotStarted")
        }
        description={
          campaignTracking.lastEmailSentAt
            ? `${t("widget.lastEmailLabel")} ${formatSimpleDate(campaignTracking.lastEmailSentAt, locale)}`
            : undefined
        }
      />
      <MetricCard
        label={t("widget.kpiEmails")}
        value={`${opened.toLocaleString(locale)} / ${sent.toLocaleString(locale)}`}
        description={
          sent > 0
            ? t("widget.kpiOpenRate", {
                percent: Math.round((opened / sent) * 100),
              })
            : undefined
        }
        variant={sent === 0 ? "muted" : "default"}
      />
      {traffic && traffic.freeCreditsBurned > 0 ? (
        <MetricCard
          label={t("widget.kpiCredits")}
          value={traffic.freeCreditsBurned.toLocaleString(locale, {
            maximumFractionDigits: 2,
          })}
          description={t("widget.kpiCreditsHint")}
        />
      ) : (
        <MetricCard
          label={t("widget.kpiAge")}
          value={t("widget.kpiAgeValue", { count: ageDays ?? 0 })}
          description={t("widget.kpiAgeHint", {
            date: formatSimpleDate(createdAt, locale),
          })}
        />
      )}
    </MetricGrid>
  );
}

// ─── Overview tab content ─────────────────────────────────────────────────────

function OverviewTab({
  data,
  locale,
  t,
  leadsT,
}: {
  data: NonNullable<LeadGetResponseOutput["lead"]>;
  locale: CountryLanguage;
  t: ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;
  leadsT: LeadsT;
}): React.JSX.Element {
  const { contactDetails, campaignTracking, engagement } = data;

  const openRate =
    campaignTracking.emailsSent > 0
      ? Math.round(
          (engagement.emailsOpened / campaignTracking.emailsSent) * 100,
        )
      : 0;
  const clickRate =
    campaignTracking.emailsSent > 0
      ? Math.round(
          (engagement.emailsClicked / campaignTracking.emailsSent) * 100,
        )
      : 0;
  const clickToOpenRate =
    engagement.emailsOpened > 0
      ? Math.round((engagement.emailsClicked / engagement.emailsOpened) * 100)
      : 0;
  return (
    <Div className="flex flex-col gap-4">
      {/* Campaign funnel */}
      <SectionGroup title={t("widget.campaignFunnel")}>
        <CampaignFunnel currentStage={campaignTracking.currentCampaignStage} />
        {campaignTracking.source && (
          <Div className="mt-2 flex items-center gap-2">
            <P className="text-xs text-muted-foreground">
              {t("widget.sourceLabel")}
            </P>
            <Badge variant="outline" className="text-xs">
              {leadsT(campaignTracking.source)}
            </Badge>
          </Div>
        )}
        {campaignTracking.lastEmailSentAt && (
          <P className="text-xs text-muted-foreground mt-2">
            {t("widget.lastEmailLabel")}{" "}
            {formatSimpleDate(campaignTracking.lastEmailSentAt, locale)}
          </P>
        )}
      </SectionGroup>

      {/* Campaign performance */}
      <SectionGroup title={t("widget.campaignPerformance")}>
        <MetricGrid columns={3}>
          <MetricCard
            label={t("widget.emailsSent")}
            value={campaignTracking.emailsSent}
            variant="info"
          />
          <MetricCard
            label={t("widget.opened")}
            value={engagement.emailsOpened}
            variant="success"
          />
          <MetricCard
            label={t("widget.clicked")}
            value={engagement.emailsClicked}
            variant="default"
          />
        </MetricGrid>
        <Div className="flex flex-col gap-3 mt-3">
          <ProgressBlock
            value={openRate}
            label={t("widget.openRate")}
            variant={openRate > 50 ? "success" : "default"}
          />
          <ProgressBlock
            value={clickRate}
            label={t("widget.clickRate")}
            variant={clickRate > 10 ? "success" : "default"}
          />
          {engagement.emailsOpened > 0 && (
            <ProgressBlock
              value={clickToOpenRate}
              label={t("widget.clickToOpenRate")}
              variant={clickToOpenRate > 20 ? "success" : "default"}
            />
          )}
        </Div>
      </SectionGroup>

      {/* Contact details */}
      <SectionGroup title={t("widget.contactDetails")}>
        <DetailGrid columns={2}>
          {contactDetails.phone && (
            <Div className="flex items-center gap-2">
              <Phone className="h-3 w-3 text-muted-foreground flex-shrink-0" />
              <P className="text-sm">{contactDetails.phone}</P>
              <CopyButton
                text={contactDetails.phone}
                label={t("widget.copyPhone")}
              />
            </Div>
          )}
          {contactDetails.website && (
            <Div className="flex items-center gap-2">
              <Globe className="h-3 w-3 text-muted-foreground flex-shrink-0" />
              <ExternalLink
                href={contactDetails.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-info hover:underline truncate flex items-center gap-1"
              >
                {contactDetails.website}
                <ExternalLinkIcon className="h-3 w-3 flex-shrink-0" />
              </ExternalLink>
            </Div>
          )}
          <DetailField
            label={t("widget.country")}
            value={contactDetails.country}
          />
          <DetailField
            label={t("widget.language")}
            value={contactDetails.language}
          />
        </DetailGrid>
      </SectionGroup>
    </Div>
  );
}

// ─── Details tab content ──────────────────────────────────────────────────────

function DetailsTab({
  data,
  locale,
  t,
  onViewUserProfile,
}: {
  data: NonNullable<LeadGetResponseOutput["lead"]>;
  locale: CountryLanguage;
  t: ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;
  onViewUserProfile: (id: string) => void;
}): React.JSX.Element {
  const { engagement, conversion, metadata } = data;
  const hasSubscription = Boolean(conversion.subscriptionConfirmedAt);

  return (
    <Div className="flex flex-col gap-4">
      {/* Engagement */}
      <SectionGroup title={t("widget.engagement")}>
        <DetailGrid columns={2}>
          <DetailField
            label={t("widget.emailsOpened")}
            value={String(engagement.emailsOpened)}
          />
          <DetailField
            label={t("widget.emailsClicked")}
            value={String(engagement.emailsClicked)}
          />
          {engagement.lastEngagementAt && (
            <DetailField
              label={t("widget.lastEngagement")}
              value={formatSimpleDate(engagement.lastEngagementAt, locale)}
            />
          )}
        </DetailGrid>
        {engagement.unsubscribedAt && (
          <ResultBanner
            variant="danger"
            icon={<AlertTriangle className="h-3.5 w-3.5" />}
            title={t("widget.unsubscribed")}
            message={formatSimpleDate(engagement.unsubscribedAt, locale)}
            className="mt-3"
          />
        )}
      </SectionGroup>

      {/* Conversion */}
      {(conversion.signedUpAt ??
        conversion.convertedUserId ??
        conversion.subscriptionConfirmedAt ??
        conversion.convertedAt) && (
        <SectionGroup title={t("widget.conversion")}>
          <DetailGrid columns={2}>
            {conversion.signedUpAt && (
              <DetailField
                label={t("widget.signedUp")}
                value={formatSimpleDate(conversion.signedUpAt, locale)}
              />
            )}
            {conversion.convertedAt && (
              <DetailField
                label={t("widget.convertedAt")}
                value={formatSimpleDate(conversion.convertedAt, locale)}
              />
            )}
            {conversion.subscriptionConfirmedAt && (
              <DetailField
                label={t("widget.subscriptionConfirmed")}
                value={formatSimpleDate(
                  conversion.subscriptionConfirmedAt,
                  locale,
                )}
              />
            )}
            {conversion.convertedUserId && (
              <Button
                type="button"
                variant="link"
                className="justify-start px-0"
                onClick={() =>
                  conversion.convertedUserId &&
                  onViewUserProfile(conversion.convertedUserId)
                }
              >
                {t("widget.userProfile")}
              </Button>
            )}
          </DetailGrid>
          {hasSubscription && (
            <ResultBanner
              variant="success"
              icon={<CreditCard className="h-4 w-4" />}
              title={`${t("widget.activeSubscriberSince")} ${formatSimpleDate(
                conversion.subscriptionConfirmedAt!,
                locale,
              )}`}
              className="mt-3"
            />
          )}
        </SectionGroup>
      )}

      {/* Notes & Metadata */}
      {(metadata.notes ?? Object.keys(metadata.metadata ?? {}).length > 0) && (
        <SectionGroup title={t("widget.notesAndMetadata")}>
          {metadata.notes && (
            <Div>
              <P className="text-xs text-muted-foreground mb-1">
                {t("widget.notes")}
              </P>
              <P className="text-sm whitespace-pre-wrap">{metadata.notes}</P>
            </Div>
          )}
          {metadata.metadata && Object.keys(metadata.metadata).length > 0 && (
            <>
              <Separator className="my-3" />
              <Div>
                <P className="text-xs text-muted-foreground mb-2">
                  {t("widget.metadata")}
                </P>
                <DetailGrid columns={2}>
                  {Object.entries(metadata.metadata).map(([key, val]) => (
                    <DetailField key={key} label={key} value={String(val)} />
                  ))}
                </DetailGrid>
              </Div>
            </>
          )}
        </SectionGroup>
      )}

      {/* Timestamps */}
      <SectionGroup title="">
        <DetailGrid columns={2}>
          <Div>
            <DetailField
              label={t("widget.created")}
              value={formatSimpleDate(metadata.createdAt, locale)}
            />
            {daysSince(
              metadata.createdAt instanceof Date
                ? metadata.createdAt
                : String(metadata.createdAt),
            ) !== null && (
              <P className="text-xs text-muted-foreground">
                (
                {daysSince(
                  metadata.createdAt instanceof Date
                    ? metadata.createdAt
                    : String(metadata.createdAt),
                )}{" "}
                {t("widget.daysOld")})
              </P>
            )}
          </Div>
          <DetailField
            label={t("widget.lastUpdated")}
            value={formatSimpleDate(metadata.updatedAt, locale)}
          />
        </DetailGrid>
      </SectionGroup>
    </Div>
  );
}

// ─── Identity tab content ──────────────────────────────────────────────────────

type LeadReview = LeadGetResponseOutput["review"];
type DetailT = ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;

function JourneyOverview({
  lead,
  review,
  locale,
  t,
  leadsT,
}: {
  lead: LeadGetResponseOutput["lead"];
  review: LeadReview;
  locale: CountryLanguage;
  t: DetailT;
  leadsT: LeadsT;
}): React.JSX.Element {
  const navigate = useRelatedEntityNavigation();
  const leadId = lead.basicInfo.id;
  const nextEmail = review?.nextEmailAt;
  const showQueue =
    nextEmail || lead.basicInfo.status === LeadStatus.CAMPAIGN_RUNNING;

  return (
    <Div className="flex min-w-0 flex-col gap-4">
      {showQueue && (
        <RelatedEntitiesPanel
          title={t("journey.campaign")}
          emptyTitle={t("journey.noQueue")}
          items={[
            {
              id: leadId,
              title: nextEmail
                ? t("journey.emailScheduled")
                : t("journey.campaignRunning"),
              subtitle: nextEmail
                ? formatDate(new Date(nextEmail), locale, "PPp")
                : review
                  ? t("journey.noQueue")
                  : undefined,
              action: {
                label: t("journey.openQueue"),
                onClick: () =>
                  navigate(
                    async () =>
                      (await import("@/leads/campaigns/queue/definition"))
                        .default.GET,
                    { data: { leadId, page: 1 } },
                  ),
              },
            },
          ]}
        />
      )}
      <SectionGroup title={t("journey.title")} subtitle={t("journey.subtitle")}>
        {review ? (
          <Ol className="flex min-w-0 flex-col">
            {review.events.map((event, index) => (
              <Li
                key={event.id}
                className={cn(
                  "relative ps-5",
                  index < review.events.length - 1 && "pb-4",
                )}
              >
                {index < review.events.length - 1 && (
                  <Span
                    aria-hidden="true"
                    className="absolute start-[4px] top-4 bottom-0 w-px bg-border"
                  />
                )}
                <Span
                  aria-hidden="true"
                  className={cn(
                    "absolute start-0 top-1.5 size-2.5 rounded-full",
                    index === review.events.length - 1
                      ? "bg-primary"
                      : "bg-muted-foreground/50",
                  )}
                />
                <Div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <Span className="text-sm font-medium">
                    {event.engagementType
                      ? leadsT(event.engagementType)
                      : t(event.kind)}
                  </Span>
                  <Span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                    {formatDate(new Date(event.date), locale, "PPp")}
                  </Span>
                </Div>
                {event.detail && (
                  <Span className="mt-0.5 block break-all text-xs text-muted-foreground">
                    {event.detail}
                  </Span>
                )}
              </Li>
            ))}
          </Ol>
        ) : (
          <EmptyBlock title={t("journey.unavailable")} className="py-3" />
        )}
      </SectionGroup>
    </Div>
  );
}

/** Same threshold as the abuse report default. */
const BURST_MIN_LEADS = 10;

/** First day of the trailing 30-day window (called from click handlers). */
function since(): string {
  return new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);
}

function TrafficSection({
  traffic,
  locale,
  t,
}: {
  traffic: NonNullable<LeadGetResponseOutput["traffic"]>;
  locale: CountryLanguage;
  t: DetailT;
}): React.JSX.Element {
  const st = useLeadAnalyticsT(locale);
  const drill = useLeadDrill();
  const isBot = isBotFamily(traffic.botFamily);
  const firstTouch = [
    dimensionValueLabel(traffic.channelType, st),
    traffic.channel && traffic.channel !== "direct" ? traffic.channel : null,
    traffic.source,
    traffic.medium,
    traffic.campaign,
  ].filter((part): part is string => Boolean(part));
  return (
    <SectionGroup title={t("traffic.title")} subtitle={t("traffic.subtitle")}>
      <DetailGrid columns={2}>
        <Div>
          <P className="text-xs text-muted-foreground">{t("traffic.agent")}</P>
          <Div className="mt-0.5 flex flex-wrap gap-1">
            <StatusPill
              status={dimensionValueLabel(traffic.botFamily, st)}
              variant={isBot ? "danger" : "success"}
            />
            {traffic.prefixLeads30d >= BURST_MIN_LEADS && (
              <StatusPill
                status={t("traffic.burstNetwork", {
                  count: traffic.prefixLeads30d,
                })}
                variant="warning"
              />
            )}
            {traffic.uaLeads30d >= BURST_MIN_LEADS && (
              <StatusPill
                status={t("traffic.sharedAgent", {
                  count: traffic.uaLeads30d,
                })}
                variant="warning"
              />
            )}
          </Div>
        </Div>
        <DetailField
          label={t("traffic.firstTouch")}
          value={firstTouch.join(" · ")}
        />
        <DetailField
          label={t("traffic.referrer")}
          value={
            referrerLabel(traffic, locale) ??
            (traffic.channelType === LeadChannelFilter.DIRECT
              ? dimensionValueLabel(LeadChannelFilter.DIRECT, st)
              : null)
          }
        />
        <DetailField
          label={t("traffic.landingPath")}
          value={traffic.landingPath}
          mono
        />
        <DetailField
          label={t("traffic.refCode")}
          value={traffic.refCode}
          mono
        />
        <DetailField
          label={t("traffic.freeCredits")}
          value={traffic.freeCreditsBurned.toLocaleString(locale, {
            maximumFractionDigits: 2,
          })}
        />
        {traffic.ipPrefix && (
          <Div className="flex items-end justify-between gap-2">
            <DetailField
              label={t("traffic.network")}
              value={
                <Span className="flex flex-col">
                  <Span className="font-mono">{traffic.ipPrefix}</Span>
                  <Span className="text-xs text-muted-foreground">
                    {t("traffic.agentLeadsIn30d", {
                      count: traffic.prefixLeads30d,
                    })}
                  </Span>
                </Span>
              }
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                drill({
                  ipPrefix: traffic.ipPrefix ?? undefined,
                  createdFrom: since(),
                })
              }
            >
              {t("traffic.openLeads")}
            </Button>
          </Div>
        )}
        {traffic.uaFingerprint && (
          <Div className="flex items-end justify-between gap-2">
            <DetailField
              label={t("traffic.sameAgent")}
              value={t("traffic.agentLeadsIn30d", {
                count: traffic.uaLeads30d,
              })}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                drill({
                  uaFingerprint: traffic.uaFingerprint ?? undefined,
                  createdFrom: since(),
                })
              }
            >
              {t("traffic.openLeads")}
            </Button>
          </Div>
        )}
      </DetailGrid>
    </SectionGroup>
  );
}

function LinkedIdentitiesTab({
  data,
  review,
  locale,
  t,
  leadsT,
  onViewUserProfile,
}: {
  data: LeadGetResponseOutput["lead"];
  review: LeadReview;
  locale: CountryLanguage;
  t: DetailT;
  leadsT: LeadsT;
  onViewUserProfile: (id: string) => void;
}): React.JSX.Element {
  const {
    identity,
    lifecycle,
    linkedLeads,
    linkedUsers,
    conversion,
    basicInfo,
  } = data;
  const navigate = useRelatedEntityNavigation();
  const newsletterT = newsletterI18n.scopedT(locale).t;
  const localDate = (date: Date): string =>
    formatDate(new Date(date), locale, "PPp");
  const evidenceLabel = (reason: string): string => {
    const evidence = Object.entries(LeadLinkEvidence).find(
      ([key]) => key === reason,
    );
    return evidence ? t(evidence[1]) : reason;
  };
  const legacyAccounts: RelatedEntityItem[] = linkedUsers.map((link) => ({
    id: link.userId,
    title: link.publicName || link.email,
    subtitle: link.email,
    meta: [evidenceLabel(link.linkReason), localDate(link.linkedAt)].join(
      " · ",
    ),
    action: {
      label: t("journey.openAccount"),
      onClick: () => onViewUserProfile(link.userId),
    },
  }));
  if (
    conversion.convertedUserId &&
    !legacyAccounts.some(({ id }) => id === conversion.convertedUserId)
  ) {
    const userId = conversion.convertedUserId;
    legacyAccounts.push({
      id: userId,
      title: userId,
      subtitle: t("journey.recordedConversion"),
      meta: conversion.convertedAt
        ? localDate(conversion.convertedAt)
        : undefined,
      action: {
        label: t("journey.openAccount"),
        onClick: () => onViewUserProfile(userId),
      },
    });
  }
  if (
    review?.attributedUserId &&
    !legacyAccounts.some(({ id }) => id === review.attributedUserId)
  ) {
    const userId = review.attributedUserId;
    legacyAccounts.push({
      id: userId,
      title: userId,
      subtitle: t("journey.attributedAccount"),
      meta: t("journey.attributionOnly"),
      action: {
        label: t("journey.openAccount"),
        onClick: () => onViewUserProfile(userId),
      },
    });
  }

  const linkedAccounts =
    review?.accountAssociations?.map((record): RelatedEntityItem => {
      const meta = (
        <Div className="flex w-full min-w-0 flex-col gap-1 [overflow-wrap:anywhere]">
          <Span>{t("journey.leadReference", { id: record.leadId })}</Span>
          <Span>{t("journey.accountReference", { id: record.userId })}</Span>
          <Span>
            {[
              record.reason
                ? evidenceLabel(record.reason)
                : t(record.association),
              record.recordedAt ? localDate(record.recordedAt) : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Span>
        </Div>
      );
      return {
        id: `${record.leadId}/${record.userId}/${record.association}`,
        title: record.publicName || record.email || record.userId,
        subtitle: record.email ?? undefined,
        meta,
        action: {
          label: t("journey.openAccount"),
          onClick: () => onViewUserProfile(record.userId),
        },
      };
    }) ?? legacyAccounts;

  const evidenceById = new Map(
    review?.relatedLeadEvidence?.map((record) => [record.leadId, record]),
  );
  const touchSummary = (
    date: Date,
    channel: string,
    source: string | null,
    campaign: string | null,
  ): string =>
    [localDate(date), channel, source === channel ? null : source, campaign]
      .filter(Boolean)
      .join(" · ");

  const relatedLeads = linkedLeads.map((link): RelatedEntityItem => {
    const badge = (
      <StatusPill
        status={leadsT(link.status)}
        variant={STATUS_VARIANT[link.status] ?? "default"}
      />
    );
    const record = evidenceById.get(link.linkedLeadId);
    const attribution = record?.attribution;
    const linkEvidence = [
      evidenceLabel(link.linkReason),
      localDate(link.linkedAt),
      link.ipAddress,
    ]
      .filter(Boolean)
      .join(" · ");
    const meta = (
      <Div className="flex w-full min-w-0 flex-col gap-1 [overflow-wrap:anywhere]">
        <Span>{linkEvidence}</Span>
        <Span>{t("journey.leadReference", { id: link.linkedLeadId })}</Span>
        {record ? (
          <>
            <Span>
              {t("journey.leadSource", { source: leadsT(record.source) })}
            </Span>
            <Span>
              {record.guestConsentAt
                ? t("journey.guestConsentOn", {
                    date: localDate(record.guestConsentAt),
                  })
                : t("journey.guestConsentMissing")}
            </Span>
            {record.guestConsentVersion !== null ? (
              <Span>
                {t("journey.consentVersion", {
                  version: record.guestConsentVersion,
                })}
              </Span>
            ) : record.guestConsentAt ? (
              <Span>{t("journey.consentVersionMissing")}</Span>
            ) : null}
            {attribution ? (
              <>
                <Span>
                  {t("journey.firstTouch", {
                    touch: touchSummary(
                      attribution.firstTouchAt,
                      attribution.firstChannel,
                      attribution.firstSource,
                      attribution.firstCampaign,
                    ),
                  })}
                </Span>
                <Span>
                  {t("journey.lastTouch", {
                    touch: touchSummary(
                      attribution.lastTouchAt,
                      attribution.lastChannel,
                      attribution.lastSource,
                      attribution.lastCampaign,
                    ),
                  })}
                </Span>
              </>
            ) : (
              <Span>{t("journey.attributionMissing")}</Span>
            )}
          </>
        ) : (
          <Span>{t("journey.linkEvidenceUnavailable")}</Span>
        )}
      </Div>
    );
    return {
      id: link.linkedLeadId,
      title: link.businessName || link.email || link.linkedLeadId,
      subtitle: link.email ?? undefined,
      badges: badge,
      meta,
      action: {
        label: t("journey.openLead"),
        onClick: () =>
          navigate(async () => (await import("./definition")).default.GET, {
            urlPathParams: { id: link.linkedLeadId },
          }),
      },
    };
  });
  const wallets =
    review?.wallets.map(({ id, leadId, userId }): RelatedEntityItem => {
      const walletId = <Span className="break-all">{id}</Span>;
      return {
        id,
        title:
          leadId === basicInfo.id
            ? t("journey.thisLeadWallet")
            : userId
              ? t("journey.accountWallet")
              : t("journey.relatedLeadWallet"),
        subtitle: userId
          ? t("journey.accountReference", { id: userId })
          : leadId
            ? t("journey.leadReference", { id: leadId })
            : undefined,
        meta: walletId,
      };
    }) ?? [];
  const subscriptions =
    review?.newsletter.map((subscription): RelatedEntityItem => {
      const badge = (
        <StatusPill status={newsletterT(subscription.status)} variant="muted" />
      );
      const consent = t(
        subscription.marketingConsent
          ? "journey.consentRecorded"
          : "journey.consentAbsent",
      );
      const confirmation = subscription.confirmedAt
        ? t("journey.confirmedOn", {
            date: localDate(subscription.confirmedAt),
          })
        : t("journey.confirmationMissing");
      const optOut = subscription.unsubscribedDate
        ? t("journey.optedOutOn", {
            date: localDate(subscription.unsubscribedDate),
          })
        : t("journey.optOutDateMissing");
      const owners = [
        subscription.leadId
          ? t("journey.leadReference", { id: subscription.leadId })
          : undefined,
        subscription.userId
          ? t("journey.accountReference", { id: subscription.userId })
          : undefined,
      ]
        .filter(Boolean)
        .join(" · ");
      const meta = (
        <Div className="flex w-full min-w-0 flex-col gap-1 [overflow-wrap:anywhere]">
          {owners && <Span>{owners}</Span>}
          <Span>{[consent, confirmation, optOut].join(" · ")}</Span>
        </Div>
      );
      return {
        id: subscription.id,
        title: subscription.email,
        badges: badge,
        meta,
      };
    }) ?? [];

  return (
    <Div className="flex flex-col gap-4">
      <RelatedEntitiesPanel
        title={t("widget.linkedLeadsSection")}
        emptyTitle={t("widget.linkedLeadsEmpty")}
        subtitle={t("journey.attributionOnly")}
        items={relatedLeads}
      />
      <RelatedEntitiesPanel
        title={t("widget.linkedUsersSection")}
        emptyTitle={t("widget.linkedUsersEmpty")}
        items={linkedAccounts}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={() =>
          navigate(
            async () =>
              (await import("@/leads/attribution/definition")).default.POST,
            {
              data: { dryRun: true },
            },
          )
        }
      >
        {t("journey.previewIpMatches")}
      </Button>
      {!review && (
        <P className="text-sm text-muted-foreground">
          {t("journey.reviewUnavailable")}
        </P>
      )}
      {review && (
        <>
          <RelatedEntitiesPanel
            title={t("journey.wallets")}
            emptyTitle={t("journey.noWallets")}
            items={wallets}
          />
          <RelatedEntitiesPanel
            title={t("journey.newsletterConsent")}
            emptyTitle={t("journey.noNewsletter")}
            items={subscriptions}
          />
          <SectionGroup title={t("journey.guestConsent")}>
            <P className="text-sm">
              {review.guestConsentAt
                ? localDate(review.guestConsentAt)
                : t("journey.consentAbsent")}
            </P>
            {review.guestConsentVersion !== null && (
              <P className="text-sm text-muted-foreground">
                {t("journey.consentVersion", {
                  version: review.guestConsentVersion,
                })}
              </P>
            )}
          </SectionGroup>
        </>
      )}
      {/* Device & Identity */}
      <SectionGroup title={t("widget.deviceIdentity")}>
        <DetailGrid columns={2}>
          {identity.ipAddress && (
            <Div className="flex items-center gap-1 col-span-2">
              <Div className="flex-1 min-w-0">
                <DetailField
                  label={t("widget.ipAddress")}
                  value={identity.ipAddress}
                  mono
                  copyable
                />
              </Div>
            </Div>
          )}
          {identity.deviceType && (
            <Div>
              <P className="text-xs text-muted-foreground">
                {t("widget.deviceType")}
              </P>
              <StatusPill
                status={leadsT(identity.deviceType)}
                variant={DEVICE_VARIANT[identity.deviceType] ?? "muted"}
                className="mt-0.5"
              />
            </Div>
          )}
          <DetailField label={t("widget.browser")} value={identity.browser} />
          <DetailField label={t("widget.os")} value={identity.os} />
          {identity.referralCode && (
            <DetailField
              label={t("widget.referralCode")}
              value={identity.referralCode}
              mono
              className="col-span-2"
            />
          )}
          {identity.userAgent && (
            <Div className="col-span-2">
              <P className="text-xs text-muted-foreground">
                {t("widget.userAgent")}
              </P>
              <P className="text-xs font-mono text-muted-foreground/80 mt-0.5 break-all leading-relaxed">
                {identity.userAgent}
              </P>
            </Div>
          )}
        </DetailGrid>
      </SectionGroup>

      {/* Lifecycle timestamps */}
      {(lifecycle.bouncedAt ??
        lifecycle.invalidAt ??
        lifecycle.campaignStartedAt) && (
        <SectionGroup title={t("widget.lifecycleTimestamps")}>
          <DetailGrid columns={2}>
            {lifecycle.campaignStartedAt && (
              <DetailField
                label={t("widget.campaignStartedAt")}
                value={formatSimpleDate(lifecycle.campaignStartedAt, locale)}
              />
            )}
            {lifecycle.bouncedAt && (
              <Div className="flex items-start gap-2">
                <AlertTriangle className="h-3.5 w-3.5 text-orange-500 mt-0.5 flex-shrink-0" />
                <DetailField
                  label={t("widget.bouncedAt")}
                  value={formatSimpleDate(lifecycle.bouncedAt, locale)}
                />
              </Div>
            )}
            {lifecycle.invalidAt && (
              <Div className="flex items-start gap-2">
                <AlertCircle className="h-3.5 w-3.5 text-destructive mt-0.5 flex-shrink-0" />
                <DetailField
                  label={t("widget.invalidAt")}
                  value={formatSimpleDate(lifecycle.invalidAt, locale)}
                />
              </Div>
            )}
          </DetailGrid>
        </SectionGroup>
      )}
    </Div>
  );
}

// ─── LeadDetailContainer (GET widget) ────────────────────────────────────────

export function LeadDetailContainer(): React.JSX.Element {
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const navigate = useRelatedEntityNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const leadsT = leadsScopedTranslation.scopedT(locale).t;
  const endpointMutations = useWidgetEndpointMutations();
  const logger = useWidgetLogger();
  const [activeTab, setActiveTab] = useState("overview");
  const [copiedId, setCopiedId] = useState(false);

  const fieldValue = useWidgetValue<typeof definition.GET>();
  const isLoading = endpointMutations?.read?.isLoading ?? false;
  const { response } = useWidgetContext();
  const data = fieldValue?.lead;
  const leadId = data?.basicInfo?.id;

  const handleBack = useCallback((): void => {
    if (navigation.canGoBack) {
      navigation.pop();
    } else {
      navigation.push(leadsListDefinitions.GET);
    }
  }, [navigation]);

  const handleEdit = useCallback((): void => {
    if (!leadId || !data) {
      return;
    }
    navigation.push(definition.PATCH, {
      urlPathParams: { id: leadId },
      data: {
        email: data.basicInfo.email ?? undefined,
        businessName: data.basicInfo.businessName ?? undefined,
        contactName: data.basicInfo.contactName ?? undefined,
        status: data.basicInfo.status ?? undefined,
        phone: data.contactDetails.phone ?? undefined,
        website: data.contactDetails.website ?? undefined,
        country: data.contactDetails.country ?? undefined,
        language: data.contactDetails.language ?? undefined,
        source: data.campaignTracking.source ?? undefined,
        currentCampaignStage:
          data.campaignTracking.currentCampaignStage ?? undefined,
        notes: data.metadata.notes ?? undefined,
        metadata: stripNullValues(data.metadata.metadata),
        convertedUserId: data.conversion.convertedUserId ?? undefined,
        subscriptionConfirmedAt: data.conversion.subscriptionConfirmedAt
          ? new Date(data.conversion.subscriptionConfirmedAt)
          : undefined,
      },
      popNavigationOnSuccess: 1,
      onSuccessCallback: () => {
        endpointMutations?.read?.refetch?.();
      },
    });
  }, [navigation, leadId, data, endpointMutations]);

  const handleDelete = useCallback((): void => {
    if (!leadId) {
      return;
    }
    navigation.push(definition.DELETE, {
      urlPathParams: { id: leadId },
      renderInModal: true,
      popNavigationOnSuccess: 2,
    });
  }, [navigation, leadId]);

  const handleViewUserProfile = (userId: string): void => {
    navigate(
      async () => (await import("@/users/view/definition")).default.GET,
      {
        data: { userId },
      },
    );
  };

  const handleSendTestEmail = useCallback((): void => {
    void (async (): Promise<void> => {
      const testMailDef =
        await import("@/leads/campaigns/emails/test-mail/definition");
      navigation.push(testMailDef.default.POST, {
        renderInModal: true,
        data: undefined,
      });
    })();
  }, [navigation]);

  const handleViewInSearch = useCallback((): void => {
    navigation.push(leadsSearchDefinitions.GET);
  }, [navigation]);

  const fallbackTitle = t("widget.leadFallbackTitle");
  const backButton = (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleBack}
      className="-ms-2 gap-1 text-muted-foreground"
    >
      <ChevronLeft className="size-4" />
      {t("widget.back")}
    </Button>
  );
  if (!data) {
    if (isLoading && !fieldValue) {
      return (
        <AdminRecordDetail
          title={fallbackTitle}
          backButton={backButton}
          state={{ kind: "loading", label: t("widget.loading") }}
        />
      );
    }
    if (
      response?.success === false &&
      navigation.current?.params?.urlPathParams?.id
    ) {
      return (
        <AdminRecordDetail
          title={fallbackTitle}
          backButton={backButton}
          state={{
            kind: "error",
            title: t("widget.loadFailed"),
            message: response.message,
            action: endpointMutations?.read?.refetch
              ? {
                  label: t("widget.retryLoad"),
                  onClick: (): void => {
                    void endpointMutations.read?.refetch?.();
                  },
                }
              : undefined,
          }}
        />
      );
    }
    if (fieldValue) {
      return (
        <AdminRecordDetail
          title={fallbackTitle}
          backButton={backButton}
          state={{
            kind: "empty",
            title: t("widget.notFound"),
            icon: <AlertCircle className="size-8" />,
          }}
        />
      );
    }
    return (
      <AdminRecordDetail
        title={fallbackTitle}
        backButton={backButton}
        state={{
          kind: "empty",
          title: t("widget.selectLead"),
          icon: <Search className="size-8" />,
          action: {
            label: t("widget.selectLead"),
            onClick: () =>
              navigation.push(leadsSearchDefinitions.GET, {
                renderInModal: true,
                pickerCallback: (picked) => {
                  if (
                    typeof picked === "object" &&
                    picked !== null &&
                    "id" in picked &&
                    typeof picked.id === "string"
                  ) {
                    navigation.replace(definition.GET, {
                      urlPathParams: { id: picked.id },
                    });
                  }
                },
              }),
          },
        }}
      />
    );
  }

  const { basicInfo, conversion } = data;
  const identityCount =
    data.linkedLeads.length +
    (fieldValue.review?.accountAssociations?.length ?? data.linkedUsers.length);

  const title =
    basicInfo.businessName?.trim() ||
    basicInfo.contactName?.trim() ||
    basicInfo.email?.trim() ||
    fallbackTitle;

  const headerActions = (
    <Div className="flex flex-wrap items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={t("widget.more")}
            className="gap-1.5"
          >
            <MoreHorizontal className="size-4" />
            <Span className="hidden @sm:inline">{t("widget.more")}</Span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          {basicInfo.email && (
            <DropdownMenuItem onSelect={handleViewInSearch}>
              <Search className="size-4" />
              {t("widget.viewInSearch")}
            </DropdownMenuItem>
          )}
          {basicInfo.email && (
            <DropdownMenuItem onSelect={handleSendTestEmail}>
              <Send className="size-4" />
              {t("widget.sendTestEmail")}
            </DropdownMenuItem>
          )}
          {leadId && (
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                void copyToClipboard(leadId, logger).then((copied) => {
                  if (copied) {
                    setCopiedId(true);
                    setTimeout(() => setCopiedId(false), 1500);
                  }
                  return undefined;
                });
              }}
            >
              {copiedId ? (
                <CheckCircle
                  className="size-4 text-success"
                  aria-hidden="true"
                />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              {t("widget.copyLeadId")}
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={handleDelete}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="size-4" />
            {t("widget.delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button type="button" size="sm" onClick={handleEdit} className="gap-1.5">
        <Pencil className="size-4" />
        {t("widget.edit")}
      </Button>
    </Div>
  );

  return (
    <AdminRecordDetail
      border={false}
      title={title}
      subtitle={
        basicInfo.email && basicInfo.email.trim() !== title
          ? basicInfo.email
          : undefined
      }
      status={
        basicInfo.status
          ? {
              status: basicInfo.status,
              label: leadsT(basicInfo.status),
              variant: STATUS_VARIANT[basicInfo.status] ?? "default",
            }
          : undefined
      }
      titleAccessory={
        conversion.convertedUserId ? (
          <StatusPill status={t("widget.converted")} variant="success" />
        ) : undefined
      }
      backButton={backButton}
      actions={headerActions}
    >
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="h-auto w-full justify-start gap-2 rounded-none border-0 border-b bg-transparent p-0">
          <TabsTrigger
            value="overview"
            className="h-auto min-h-11 whitespace-normal rounded-none border-b-2 border-transparent px-2 text-start data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none"
          >
            {t("widget.tabOverview")}
          </TabsTrigger>
          <TabsTrigger
            value="details"
            className="h-auto min-h-11 whitespace-normal rounded-none border-b-2 border-transparent px-2 text-start data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none"
          >
            {t("widget.tabDetails")}
          </TabsTrigger>
          <TabsTrigger
            value="identity"
            className="h-auto min-h-11 gap-1 whitespace-normal rounded-none border-b-2 border-transparent px-2 text-start data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none"
          >
            {t("widget.tabIdentity")}
            {identityCount > 0 && (
              <Span className="text-xs tabular-nums text-muted-foreground">
                {identityCount}
              </Span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 flex flex-col gap-4">
          <LeadKpis
            data={data}
            traffic={fieldValue.traffic}
            locale={locale}
            t={t}
            leadsT={leadsT}
          />
          <JourneyOverview
            lead={data}
            review={fieldValue.review}
            locale={locale}
            t={t}
            leadsT={leadsT}
          />
          {fieldValue.traffic && (
            <TrafficSection
              traffic={fieldValue.traffic}
              locale={locale}
              t={t}
            />
          )}
          <OverviewTab data={data} locale={locale} t={t} leadsT={leadsT} />
        </TabsContent>

        <TabsContent value="details" className="mt-4">
          <DetailsTab
            data={data}
            locale={locale}
            t={t}
            onViewUserProfile={handleViewUserProfile}
          />
          {leadId && <CopyButton text={leadId} label={t("widget.copyId")} />}
        </TabsContent>

        <TabsContent value="identity" className="mt-4">
          <LinkedIdentitiesTab
            data={data}
            review={fieldValue.review}
            locale={locale}
            t={t}
            leadsT={leadsT}
            onViewUserProfile={handleViewUserProfile}
          />
        </TabsContent>
      </Tabs>
    </AdminRecordDetail>
  );
}

// ─── FormField helper ─────────────────────────────────────────────────────────

function FormField({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <Div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </Label>
      {children}
    </Div>
  );
}

// ─── LeadEditContainer (PATCH widget) ────────────────────────────────────────

export function LeadEditContainer(): React.JSX.Element {
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const { locale: leadsLocale } = useTranslation();
  const { t: tGlobal } = configScopedTranslation.scopedT(leadsLocale);
  const leadsT = leadsScopedTranslation.scopedT(locale).t;
  const form = useWidgetForm<typeof definition.PATCH>();
  const onSubmit = useWidgetOnSubmit();
  const isSubmitting = useWidgetIsSubmitting();
  const response = useWidgetResponse();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const fieldId = useId();
  const [submission, setSubmission] = useState<{ previous: typeof response }>();
  const [metadataDraft, setMetadataDraft] = useState<{
    text: string;
    valid: boolean;
  }>();

  const leadId = form.watch("id");

  const currentId = navigation.current?.params?.urlPathParams?.id;
  const targetId = currentId ?? leadId;
  const leadRead = useEndpoint(
    { GET: definition.GET },
    {
      read: {
        urlPathParams: { id: targetId ?? "" },
        queryOptions: { enabled: Boolean(targetId) },
      },
    },
    logger,
    user,
  ).read;
  const fieldLead = leadRead?.data?.lead;
  const leadName =
    fieldLead?.basicInfo.businessName?.trim() ||
    fieldLead?.basicInfo.contactName?.trim() ||
    fieldLead?.basicInfo.email?.trim() ||
    undefined;
  const prefillAppliedRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!fieldLead?.basicInfo?.id) {
      return;
    }
    if (prefillAppliedRef.current === fieldLead.basicInfo.id) {
      return;
    }
    prefillAppliedRef.current = fieldLead.basicInfo.id;
    const nestedLead = fieldLead;
    const {
      basicInfo,
      contactDetails,
      campaignTracking,
      metadata,
      conversion,
    } = nestedLead;
    if (basicInfo) {
      if (basicInfo.id) {
        form.setValue("id", basicInfo.id);
      }
      if (basicInfo.email) {
        form.setValue("email", basicInfo.email);
      }
      if (basicInfo.businessName) {
        form.setValue("businessName", basicInfo.businessName);
      }
      if (basicInfo.contactName !== undefined) {
        form.setValue("contactName", basicInfo.contactName ?? null);
      }
      if (basicInfo.status) {
        form.setValue("status", basicInfo.status);
      }
    }
    if (contactDetails) {
      if (contactDetails.phone !== undefined) {
        form.setValue("phone", contactDetails.phone ?? undefined);
      }
      if (contactDetails.website !== undefined) {
        form.setValue("website", contactDetails.website ?? undefined);
      }
      if (contactDetails.country) {
        form.setValue("country", contactDetails.country);
      }
      if (contactDetails.language) {
        form.setValue("language", contactDetails.language);
      }
    }
    if (campaignTracking) {
      if (campaignTracking.source !== undefined) {
        form.setValue("source", campaignTracking.source ?? undefined);
      }
      if (campaignTracking.currentCampaignStage !== undefined) {
        form.setValue(
          "currentCampaignStage",
          campaignTracking.currentCampaignStage ?? undefined,
        );
      }
    }
    if (metadata) {
      if (metadata.notes !== undefined) {
        form.setValue("notes", metadata.notes ?? undefined);
      }
      if (metadata.metadata !== undefined) {
        form.setValue("metadata", stripNullValues(metadata.metadata));
      }
    }
    if (conversion) {
      if (conversion.convertedUserId !== undefined) {
        form.setValue("convertedUserId", conversion.convertedUserId ?? null);
      }
      if (conversion.subscriptionConfirmedAt !== undefined) {
        form.setValue(
          "subscriptionConfirmedAt",
          conversion.subscriptionConfirmedAt
            ? new Date(conversion.subscriptionConfirmedAt)
            : null,
        );
      }
    }
  }, [form, fieldLead]);

  const handleBack = useCallback((): void => {
    if (navigation.canGoBack) {
      navigation.pop();
    } else {
      navigation.push(leadsListDefinitions.GET);
    }
  }, [navigation]);

  const handleSubmit = useCallback((): void => {
    setSubmission({ previous: response });
    onSubmit?.();
  }, [onSubmit, response]);

  const showSuccess =
    submission &&
    response?.success === true &&
    response !== submission.previous;
  const rawConfirmedAt = form.watch("subscriptionConfirmedAt");
  const confirmedAt = parseFormDate(
    rawConfirmedAt instanceof Date || typeof rawConfirmedAt === "string"
      ? rawConfirmedAt
      : undefined,
  );
  const confirmedAtValue = confirmedAt
    ? formatDate(confirmedAt, locale, "yyyy-MM-dd'T'HH:mm")
    : "";
  const savedMetadata = form.watch("metadata");
  const metadataValue =
    metadataDraft?.text ??
    (savedMetadata ? JSON.stringify(savedMetadata, null, 2) : "");
  const metadataInvalid = metadataDraft?.valid === false;

  const updateMetadata = (text: string): void => {
    try {
      const parsed = definition.PATCH.fields.children.metadata.schema.safeParse(
        text.trim() ? JSON.parse(text) : {},
      );
      setMetadataDraft({ text, valid: parsed.success });
      if (parsed.success) {
        form.setValue("metadata", parsed.data);
      }
    } catch {
      setMetadataDraft({ text, valid: false });
    }
  };

  const backButton = (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleBack}
      className="-ms-2 gap-1 text-muted-foreground"
    >
      <ChevronLeft className="size-4" />
      {t("widget.back")}
    </Button>
  );

  if (!targetId) {
    return (
      <AdminRecordDetail
        title={t("patch.form.title")}
        backButton={backButton}
        state={{
          kind: "empty",
          title: t("widget.selectLead"),
          icon: <Search className="size-8" />,
          action: {
            label: t("widget.selectLead"),
            onClick: () =>
              navigation.push(leadsSearchDefinitions.GET, {
                renderInModal: true,
                pickerCallback: (picked) => {
                  if (
                    typeof picked === "object" &&
                    picked !== null &&
                    "id" in picked &&
                    typeof picked.id === "string"
                  ) {
                    navigation.replace(definition.PATCH, {
                      urlPathParams: { id: picked.id },
                    });
                  }
                },
              }),
          },
        }}
      />
    );
  }

  if (!fieldLead) {
    const error =
      leadRead?.response?.success === false ? leadRead.response : undefined;
    return (
      <AdminRecordDetail
        title={t("patch.form.title")}
        backButton={backButton}
        state={
          error
            ? {
                kind: "error",
                title: t("widget.loadFailed"),
                message: error.message,
                action: {
                  label: t("widget.retryLoad"),
                  onClick: () => void leadRead?.refetch(),
                },
              }
            : { kind: "loading", label: t("widget.loading"), skeleton: "form" }
        }
      />
    );
  }

  return (
    <AdminForm
      title={t("patch.form.title")}
      description={leadName}
      backButton={backButton}
      primaryAction={
        <Button
          type="button"
          data-testid="endpoint-submit"
          onClick={handleSubmit}
          disabled={isSubmitting || metadataInvalid}
          className="min-h-10 gap-2"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {isSubmitting
            ? t("patch.submitButton.loadingText")
            : t("patch.submitButton.label")}
        </Button>
      }
      result={
        showSuccess && (
          <ResultBanner
            variant="success"
            icon={<CheckCircle className="size-4" />}
            title={t("patch.success.description")}
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void (async (): Promise<void> => {
                  await leadRead?.refetch();
                  navigation.replace(definition.GET, {
                    urlPathParams: { id: targetId },
                  });
                })();
              }}
            >
              {t("get.titleShort")}
            </Button>
          </ResultBanner>
        )
      }
    >
      {/* Basic Info tab */}
      <Div>
        <SectionGroup title={t("widget.tabBasic")}>
          <Div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
            <FormField id={`${fieldId}-email`} label={t("patch.email.label")}>
              <Input
                id={`${fieldId}-email`}
                name="email"
                type="email"
                placeholder={t("patch.email.placeholder")}
                value={form.watch("email") ?? ""}
                onChangeText={(v) => form.setValue("email", v)}
              />
            </FormField>
            <FormField
              id={`${fieldId}-businessName`}
              label={t("patch.businessName.label")}
            >
              <Input
                id={`${fieldId}-businessName`}
                name="businessName"
                placeholder={t("patch.businessName.placeholder")}
                value={form.watch("businessName") ?? ""}
                onChangeText={(v) => form.setValue("businessName", v)}
              />
            </FormField>
            <FormField
              id={`${fieldId}-contactName`}
              label={t("patch.contactName.label")}
            >
              <Input
                id={`${fieldId}-contactName`}
                name="contactName"
                placeholder={t("patch.contactName.placeholder")}
                value={form.watch("contactName") ?? ""}
                onChangeText={(v) => form.setValue("contactName", v)}
              />
            </FormField>
            <FormField id={`${fieldId}-status`} label={t("patch.status.label")}>
              <Select
                value={form.watch("status") ?? ""}
                onValueChange={(v) => {
                  const parsed = asLeadStatus(v);
                  if (parsed !== undefined) {
                    form.setValue("status", parsed);
                  }
                }}
              >
                <SelectTrigger id={`${fieldId}-status`}>
                  <SelectValue placeholder={t("patch.status.placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  {LeadStatusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {leadsT(opt.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField id={`${fieldId}-phone`} label={t("patch.phone.label")}>
              <Input
                id={`${fieldId}-phone`}
                name="phone"
                type="tel"
                placeholder={t("patch.phone.placeholder")}
                value={form.watch("phone") ?? ""}
                onChangeText={(v) => form.setValue("phone", v)}
              />
            </FormField>
            <FormField
              id={`${fieldId}-website`}
              label={t("patch.website.label")}
            >
              <Input
                id={`${fieldId}-website`}
                name="website"
                type="url"
                placeholder={t("patch.website.placeholder")}
                value={form.watch("website") ?? ""}
                onChangeText={(v) => form.setValue("website", v)}
              />
            </FormField>
            <FormField
              id={`${fieldId}-country`}
              label={t("patch.country.label")}
            >
              <Select
                value={form.watch("country") ?? ""}
                onValueChange={(v) => {
                  const parsed = asCountry(v);
                  if (parsed !== undefined) {
                    form.setValue("country", parsed);
                  }
                }}
              >
                <SelectTrigger id={`${fieldId}-country`}>
                  <SelectValue placeholder={t("patch.country.placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  {CountriesOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {tGlobal(opt.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField
              id={`${fieldId}-language`}
              label={t("patch.language.label")}
            >
              <Select
                value={form.watch("language") ?? ""}
                onValueChange={(v) => {
                  const parsed = asLanguage(v);
                  if (parsed !== undefined) {
                    form.setValue("language", parsed);
                  }
                }}
              >
                <SelectTrigger id={`${fieldId}-language`}>
                  <SelectValue placeholder={t("patch.language.placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  {LanguagesOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {tGlobal(opt.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </Div>
        </SectionGroup>
      </Div>

      {/* Campaign tab */}
      <Div>
        <SectionGroup title={t("widget.tabCampaign")}>
          <Div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
            <FormField id={`${fieldId}-source`} label={t("patch.source.label")}>
              <Select
                value={form.watch("source") ?? ""}
                onValueChange={(v) => {
                  const parsed = asLeadSource(v);
                  if (parsed !== undefined) {
                    form.setValue("source", parsed);
                  }
                }}
              >
                <SelectTrigger id={`${fieldId}-source`}>
                  <SelectValue placeholder={t("patch.source.placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  {LeadSourceOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {leadsT(opt.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField
              id={`${fieldId}-currentCampaignStage`}
              label={t("patch.currentCampaignStage.label")}
            >
              <Select
                value={form.watch("currentCampaignStage") ?? ""}
                onValueChange={(v) => {
                  const parsed = asEmailCampaignStage(v);
                  if (parsed !== undefined) {
                    form.setValue("currentCampaignStage", parsed);
                  }
                }}
              >
                <SelectTrigger id={`${fieldId}-currentCampaignStage`}>
                  <SelectValue
                    placeholder={t("patch.currentCampaignStage.placeholder")}
                  />
                </SelectTrigger>
                <SelectContent>
                  {EmailCampaignStageOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {leadsT(opt.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </Div>
          <Div className="mt-4" />
          <FormField id={`${fieldId}-notes`} label={t("patch.notes.label")}>
            <Textarea
              id={`${fieldId}-notes`}
              name="notes"
              className="min-h-[80px]"
              placeholder={t("patch.notes.placeholder")}
              value={form.watch("notes") ?? ""}
              onChange={(e) => form.setValue("notes", e.target.value)}
            />
          </FormField>
        </SectionGroup>
      </Div>

      {/* Advanced tab */}
      <Div>
        <SectionGroup
          title={t("widget.tabAdvanced")}
          collapsible
          defaultOpen={false}
        >
          <Div className="flex flex-col gap-4">
            <FormField
              id={`${fieldId}-convertedUserId`}
              label={t("patch.convertedUserId.label")}
            >
              <Input
                id={`${fieldId}-convertedUserId`}
                name="convertedUserId"
                placeholder={t("patch.convertedUserId.placeholder")}
                value={form.watch("convertedUserId") ?? ""}
                onChangeText={(v) =>
                  form.setValue("convertedUserId", v || null)
                }
              />
            </FormField>
            <FormField
              id={`${fieldId}-subscriptionConfirmedAt`}
              label={t("patch.subscriptionConfirmedAt.label")}
            >
              <Input
                id={`${fieldId}-subscriptionConfirmedAt`}
                name="subscriptionConfirmedAt"
                type="datetime-local"
                value={confirmedAtValue}
                onChangeText={(v) =>
                  form.setValue(
                    "subscriptionConfirmedAt",
                    v ? new Date(v) : null,
                  )
                }
              />
            </FormField>
            <FormField
              id={`${fieldId}-metadata`}
              label={t("patch.metadata.label")}
            >
              <Textarea
                id={`${fieldId}-metadata`}
                name="metadata"
                className="min-h-[100px] font-mono"
                placeholder={t("patch.metadata.placeholder")}
                value={metadataValue}
                aria-invalid={metadataInvalid}
                aria-describedby={
                  metadataInvalid ? `${fieldId}-metadata-error` : undefined
                }
                onChange={(e) => updateMetadata(e.target.value)}
              />
              {metadataInvalid && (
                <P
                  id={`${fieldId}-metadata-error`}
                  className="text-sm text-destructive"
                >
                  {t("patch.metadata.description")}
                </P>
              )}
            </FormField>
          </Div>
        </SectionGroup>
      </Div>
    </AdminForm>
  );
}
