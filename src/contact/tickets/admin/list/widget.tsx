/**
 * Support queue outside the /tools collection canvas: CLI, MCP, AI tool
 * cards and native. /tools renders the declared ui.view (list + kanban).
 */

"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { scopedTranslation as senseTranslation } from "next-vibe/dataflow/dashboard/i18n";
import {
  SENSE_PERIODS,
  type SensePeriod,
} from "next-vibe/dataflow/dashboard/schema";
import { Choice } from "next-vibe/dataflow/dashboard/widget/block-editor";
import { BlockResult } from "next-vibe/dataflow/dashboard/widget/results";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { isAgentPlatform } from "next-vibe/platforms/platforms";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "next-vibe/ui/components/accordion";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Inbox } from "next-vibe/ui/components/icons/Inbox";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { formatDuration } from "next-vibe/unified-ui/analytics/format";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { PaginationWidget } from "next-vibe/unified-ui/widgets/containers/pagination/widget";
import { type JSX, type ReactNode, useState } from "react";

import { isCliPlatform, TicketStatusPill } from "../../[ticketId]/widget";
import {
  FIRST_REPLY_DEFAULT_PERIOD,
  SUPPORT_TICKETS_ADMIN_ALIAS,
} from "../../constants";
import { scopedTranslation } from "../../i18n";
import type { SupportTicketAdminRow } from "./definition";
import definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

function FirstReplyTime({
  result,
  period,
}: {
  period?: SensePeriod;
  result: NonNullable<
    ReturnType<typeof useWidgetValue<typeof definition.GET>>
  >["firstReplyTime"];
}): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  return result ? (
    <BlockResult
      locale={locale}
      period={period ?? FIRST_REPLY_DEFAULT_PERIOD}
      block={{
        id: "firstReplyTime",
        source: { tool: SUPPORT_TICKETS_ADMIN_ALIAS, figure: "firstReplyTime" },
        heading: t("admin.workflow.averageReplyTime"),
        display: "tile",
        width: 12,
        result,
      }}
    />
  ) : null;
}

export function SupportQueueControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const value = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t: senseT } = senseTranslation.scopedT(locale);
  const [showTimes, setShowTimes] = useState(false);
  const [period, setPeriod] = useState<SensePeriod>(FIRST_REPLY_DEFAULT_PERIOD);
  const embedded = Boolean(
    form?.watch("customerId") || form?.watch("partnerId"),
  );
  const selectedTime = useApiQuery({
    endpoint: definition.GET,
    user,
    logger,
    requestData: { replyPeriod: period, paginationInfo: { page: 1, limit: 1 } },
    options: {
      enabled: showTimes && !embedded && period !== FIRST_REPLY_DEFAULT_PERIOD,
    },
  });
  const openTicket = (ticketId: string): void => {
    void import("../[ticketId]/definition").then(({ default: detail }) =>
      navigation.push(detail.GET, { urlPathParams: { ticketId } }),
    );
  };
  const times =
    period === FIRST_REPLY_DEFAULT_PERIOD ? value : selectedTime.data;
  return (
    <CollectionSlots
      wrapPresetTabs
      renderCell={(column, cell) => {
        if (
          column !== "waitingSince" ||
          (typeof cell !== "string" && !(cell instanceof Date))
        ) {
          return undefined;
        }
        const since = new Date(cell).getTime();
        return Number.isFinite(since) ? (
          <Span>
            <Span className="@2xl/rw:hidden">
              {t("admin.list.waitingSince")}{" "}
            </Span>
            {formatDuration(Math.max(Date.now() - since, 0), locale)}
          </Span>
        ) : undefined;
      }}
      toolbarLeading={
        !embedded &&
        value?.firstReplyTime && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={showTimes}
            onClick={() => setShowTimes((current) => !current)}
          >
            {t("admin.workflow.replyTimes")}
          </Button>
        )
      }
      header={
        showTimes && (
          <Div className="flex flex-col gap-2 pb-2">
            <Div className="w-full max-w-56">
              <Choice
                label={senseT("view.period")}
                value={period}
                options={SENSE_PERIODS.map((option) => ({
                  value: option,
                  label: senseT(`view.periods.${option}`),
                }))}
                onSelect={setPeriod}
              />
            </Div>
            {period !== FIRST_REPLY_DEFAULT_PERIOD && selectedTime.isLoading ? (
              <LoadingBlock message={t("widget.loading")} />
            ) : times?.firstReplyTime ? (
              <>
                <FirstReplyTime result={times.firstReplyTime} period={period} />
                {times.longestReplyTimes &&
                  times.longestReplyTimes.rows.length > 0 && (
                    <BlockResult
                      locale={locale}
                      period={period}
                      onOpen={(link) => {
                        const ticketId = link.urlPathParams?.ticketId;
                        if (ticketId) {
                          openTicket(ticketId);
                        }
                      }}
                      block={{
                        id: "longestReplyTimes",
                        source: {
                          tool: SUPPORT_TICKETS_ADMIN_ALIAS,
                          figure: "longestReplyTimes",
                        },
                        heading: t("admin.workflow.longestReplyTimes"),
                        display: "table",
                        width: 12,
                        result: times.longestReplyTimes,
                      }}
                    />
                  )}
              </>
            ) : (
              <Span role="alert">{senseT("view.failed")}</Span>
            )}
          </Div>
        )
      }
      rowActions={(row) => {
        if (
          row.waitingOnSupport !== true ||
          typeof row.ticketRef !== "string"
        ) {
          return [];
        }
        const ticketId = row.ticketRef;
        return [
          {
            id: "reply",
            label: t("admin.reply.titleShort"),
            placement: "button",
            showOnPhone: true,
            run: () => openTicket(ticketId),
          },
        ];
      }}
    >
      {children}
    </CollectionSlots>
  );
}

export function SupportTicketsAdminListWidget({
  field,
}: CustomWidgetProps): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const navigation = useWidgetNavigation();
  const tickets = value?.tickets ?? [];
  const counts = value?.countsByStatus;

  const open = (ticket: SupportTicketAdminRow): void => {
    void import("../[ticketId]/definition").then(({ default: detail }) =>
      navigation.push(detail.GET, {
        urlPathParams: { ticketId: ticket.ticketRef },
      }),
    );
  };

  const summary = counts
    ? t("admin.list.summary", {
        open: counts.new + counts.inProgress,
        waiting: counts.waitingForUser,
        done: counts.resolved + counts.closed,
      })
    : undefined;

  const needsReply = value
    ? `${t("admin.list.presets.needsReply")} (${new Intl.NumberFormat(toIntlLocale(locale)).format(value.needsReplyCount)})`
    : undefined;

  if (isCliPlatform(platform)) {
    return (
      <Div className="flex flex-col gap-1">
        {summary && <Span className="text-muted-foreground">{summary}</Span>}
        {needsReply && <Span>{needsReply}</Span>}
        {tickets.length === 0 && <Span>{t("admin.list.empty")}</Span>}
        {tickets.map((ticket) => (
          <Span key={ticket.id}>
            {`${ticket.waitingOnSupport ? "● " : "  "}${ticket.ticketRef} · ${t(ticket.status)} · ${t(ticket.category)} · ${ticket.requesterName}${ticket.requesterEmail ? ` <${ticket.requesterEmail}>` : ""} · ${ticket.title} · ${t(ticket.feedbackState)}${ticket.feedbackImpact ? ` · ${t(ticket.feedbackImpact)}` : ""}${ticket.feedbackTaskTitles ? ` · ${ticket.feedbackTaskTitles}` : ""}`}
          </Span>
        ))}
      </Div>
    );
  }

  return (
    <WidgetShell className="gap-3">
      {summary && (
        <Span className="text-sm text-muted-foreground">{summary}</Span>
      )}
      {needsReply && <Span className="text-sm">{needsReply}</Span>}
      <FirstReplyTime result={value?.firstReplyTime} />
      {tickets.length > 0 ? (
        <Div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border bg-card">
          {tickets.map((ticket) => (
            <Div
              key={ticket.id}
              tabIndex={0}
              onClick={() => open(ticket)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  open(ticket);
                }
              }}
              className={cn(
                "flex cursor-pointer flex-col gap-1 px-4 py-3 outline-none hover:bg-accent/50 focus-visible:bg-accent/50",
                ticket.waitingOnSupport && "border-l-2 border-l-primary",
              )}
            >
              <Div className="flex flex-row flex-wrap items-center gap-2">
                <Span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {ticket.ticketRef}
                </Span>
                <TicketStatusPill
                  status={ticket.status}
                  t={t}
                  audience="support"
                />
                <Span className="text-xs text-muted-foreground">
                  {t(ticket.category)}
                </Span>
                {ticket.priority && (
                  <Span className="text-xs text-muted-foreground">
                    {t(ticket.priority)}
                  </Span>
                )}
                <Span className="ml-auto text-xs text-muted-foreground">
                  {formatSimpleDate(ticket.lastActivityAt, locale)}
                </Span>
              </Div>
              <Span className="text-sm font-semibold [overflow-wrap:anywhere]">
                {ticket.title}
              </Span>
              <Span className="text-xs text-muted-foreground">
                {ticket.requesterName}
                {ticket.requesterEmail ? ` · ${ticket.requesterEmail}` : ""}
                {ticket.isGuest ? ` · ${t("widget.guest")}` : ""}
              </Span>
              <Span className="text-xs text-muted-foreground">
                {t(ticket.feedbackState)}
                {ticket.feedbackImpact ? ` · ${t(ticket.feedbackImpact)}` : ""}
                {ticket.feedbackTaskTitles
                  ? ` · ${ticket.feedbackTaskTitles}`
                  : ""}
              </Span>
            </Div>
          ))}
        </Div>
      ) : (
        <Div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-10 text-center">
          <Inbox className="h-5 w-5 text-muted-foreground" />
          <Span className="text-sm text-muted-foreground">
            {t("admin.list.empty")}
          </Span>
        </Div>
      )}
      {value?.paginationInfo && tickets.length > 0 && (
        <PaginationWidget
          field={withValue(
            field.children.paginationInfo,
            value.paginationInfo,
            value,
          )}
          fieldName={"paginationInfo"}
        />
      )}
    </WidgetShell>
  );
}

/** Contact activity is read directly from the support queue. The ticket thread
 * owns its messages, mailbox attribution, replies and status on every surface.
 */
export function ContactTicketActivity(
  scope: { customerId: string } | { partnerId: string },
): JSX.Element | null {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  if (
    responseOnly ||
    isCliPlatform(platform) ||
    isAgentPlatform(platform) ||
    user.isPublic ||
    !user.roles.includes(UserPermissionRole.ADMIN)
  ) {
    return null;
  }
  return (
    <Accordion collapsible className="rounded-lg border bg-card px-4">
      <AccordionItem value="support-tickets">
        <AccordionTrigger className="text-start text-sm">
          {scopedTranslation
            .scopedT(locale)
            .t("widget.customerSupportActivity")}
        </AccordionTrigger>
        <AccordionContent>
          <EndpointsPage
            endpoint={definition}
            locale={locale}
            user={user}
            logger={logger}
            platform={platform}
            endpointOptions={{
              read: {
                initialState: {
                  ...scope,
                  paginationInfo: { page: 1, limit: 10 },
                },
              },
            }}
          />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
