/**
 * Support queue outside the /tools collection canvas: CLI, MCP, AI tool
 * cards and native. /tools renders the declared ui.view (list + kanban).
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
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
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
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
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { PaginationWidget } from "next-vibe/unified-ui/widgets/containers/pagination/widget";
import { type JSX, type ReactNode, useState } from "react";

import { isCliPlatform, TicketStatusPill } from "../../[ticketId]/widget";
import { SUPPORT_TICKETS_ADMIN_ALIAS } from "../../constants";
import { scopedTranslation } from "../../i18n";
import type { SupportTicketAdminRow } from "./definition";
import definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

function elapsedWait(
  since: string | Date,
  locale: Parameters<typeof formatDuration>[1],
): string {
  return formatDuration(
    Math.max(Date.now() - new Date(since).getTime(), 0),
    locale,
    "long",
  );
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
  const [showTickets, setShowTickets] = useState(false);
  const [showTimes, setShowTimes] = useState(false);
  const [showAllFigures, setShowAllFigures] = useState(false);
  const embedded = Boolean(
    form?.watch("customerId") ||
    form?.watch("partnerId") ||
    form?.watch("beforeCreatedAt"),
  );
  const waiting = !embedded && form?.watch("needsReply") === true;
  const first =
    waiting && (form?.watch("paginationInfo.page") ?? 1) === 1
      ? value?.tickets[0]
      : undefined;
  const people = waiting ? value?.waitingByPerson : undefined;
  const oldest = people?.[0]?.waitingSince ?? first?.waitingSince;
  const oldestTicket = people?.[0]?.tickets[0]?.ticketRef ?? first?.ticketRef;
  const count = new Intl.NumberFormat(stableIntlLocale(locale));
  const openTicket = (ticketId: string): void => {
    void import("../[ticketId]/definition").then(({ default: detail }) =>
      navigation.push(detail.GET, { urlPathParams: { ticketId } }),
    );
  };
  return (
    <CollectionSlots
      wrapPresetTabs
      presetDisclosureLabel={
        embedded ? undefined : t("admin.workflow.moreViews")
      }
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
            {elapsedWait(cell, locale)}
          </Span>
        ) : undefined;
      }}
      body={
        people?.length && !showTickets ? (
          <Div className="divide-y overflow-hidden rounded-xl border bg-card">
            {people.map((person) => (
              <Div
                key={person.tickets[0]?.ticketRef}
                className="flex flex-col gap-1 px-4 py-3"
              >
                <Div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <Span className="font-semibold">{person.name}</Span>
                  <Span className="text-sm text-muted-foreground">
                    {t("admin.list.waitingSince")}{" "}
                    {elapsedWait(person.waitingSince, locale)}
                  </Span>
                </Div>
                {person.tickets.map((ticket) => (
                  <Div
                    key={ticket.ticketRef}
                    className="flex flex-wrap items-center gap-x-2"
                  >
                    <Button
                      type="button"
                      variant="link"
                      className="h-auto min-h-8 max-w-full justify-start whitespace-normal px-0 text-start"
                      onClick={() => openTicket(ticket.ticketRef)}
                    >
                      {`${ticket.ticketRef} · ${ticket.title}`}
                    </Button>
                    <TicketStatusPill
                      status={ticket.status}
                      t={t}
                      audience="support"
                    />
                    {person.tickets.length > 1 && ticket.waitingSince && (
                      <Span className="text-sm text-muted-foreground">
                        {t("admin.list.waitingSince")}{" "}
                        {elapsedWait(ticket.waitingSince, locale)}
                      </Span>
                    )}
                  </Div>
                ))}
              </Div>
            ))}
          </Div>
        ) : undefined
      }
      toolbarLeading={
        !embedded &&
        value?.view && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={showTimes}
            onClick={() => setShowTimes((current) => !current)}
          >
            {t("admin.workflow.replyHistory")}
          </Button>
        )
      }
      header={
        <>
          {waiting && value && (
            <Div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
              <Div className="min-w-0">
                <H2 className="text-base font-semibold">
                  {value.waitingPeople === undefined
                    ? t("admin.workflow.waitingNow", {
                        count: count.format(value.paginationInfo.totalCount),
                      })
                    : t("admin.workflow.waitingPeople", {
                        count: count.format(value.waitingPeople),
                      })}
                </H2>
                {value.waitingPeople !== undefined && (
                  <Span className="block text-sm text-muted-foreground">
                    {t("admin.workflow.waitingNow", {
                      count: count.format(value.paginationInfo.totalCount),
                    })}
                  </Span>
                )}
                {oldest && (
                  <Span className="text-sm text-muted-foreground">
                    {t("admin.workflow.longestCurrentWait", {
                      duration: elapsedWait(oldest, locale),
                    })}
                  </Span>
                )}
              </Div>
              <Div className="flex flex-wrap gap-2">
                {oldestTicket && (
                  <Button
                    type="button"
                    onClick={() => openTicket(oldestTicket)}
                  >
                    {t("admin.workflow.answerOldest")}
                  </Button>
                )}
                {Boolean(people?.length) && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowTickets(!showTickets)}
                  >
                    {showTickets
                      ? t("admin.workflow.byPerson")
                      : t("admin.workflow.byTicket")}
                  </Button>
                )}
              </Div>
            </Div>
          )}
          {showTimes && (
            <Div className="mb-3 flex flex-col gap-2 rounded-xl border p-3">
              <Div className="flex flex-wrap items-center justify-between gap-2">
                <H2 className="text-base font-semibold">
                  {t("admin.workflow.replyHistory")}
                </H2>
                {value?.view?.origin === "default" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-pressed={showAllFigures}
                    onClick={() => setShowAllFigures((current) => !current)}
                  >
                    {t("admin.workflow.allFigures")}
                  </Button>
                )}
              </Div>
              <SenseDashboardWidget
                inline
                visibleBlock={(block) =>
                  showAllFigures ||
                  block.source.tool !== SUPPORT_TICKETS_ADMIN_ALIAS ||
                  ![
                    "openTickets",
                    "waitingTickets",
                    "closedTickets",
                    "ticketsNeedingReply",
                  ].includes(block.source.figure)
                }
              />
            </Div>
          )}
        </>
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

  const open = (ticket: SupportTicketAdminRow): void => {
    void import("../[ticketId]/definition").then(({ default: detail }) =>
      navigation.push(detail.GET, {
        urlPathParams: { ticketId: ticket.ticketRef },
      }),
    );
  };

  if (isCliPlatform(platform)) {
    return (
      <Div className="flex flex-col gap-1">
        {value?.view && <SenseDashboardWidget inline />}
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
      {value?.view && <SenseDashboardWidget inline />}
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
